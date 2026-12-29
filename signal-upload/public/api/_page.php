<?php
// RSS のないサイトのページから記事へのリンクを読み取り、RSS の形にする
// 決まりは worker/page.ts と同じ。変えるときは両方をそろえる

const MAX_HTML = 1048576;
const MAX_ITEMS = 30;
const MIN_ITEMS = 3;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?';
const DATE_PATTERN = '\b(20\d\d)\s?(?:-|\.|\/|年)\s?(\d{1,2})\s?(?:-|\.|\/|月)\s?(\d{1,2})(?!\d)'
    . '|\b' . MONTH . '\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d\d)\b'
    . '|\b(\d{1,2})(?:st|nd|rd|th)?\s+' . MONTH . ',?\s+(20\d\d)\b';
const SEPARATORS = '(?:\s|·|・|\||\/|–|—|-)*';

// 一覧・会員・会社案内など、記事ではないページ
const NOT_ARTICLE = '/\/(?:tags?|categor(?:y|ies)|authors?|page)(?:\/[^\/]+)?\/?$|\/(?:log-?in|sign-?in|sign-?up|register|search|privacy[^\/]*|terms[^\/]*|contact[^\/]*|about[^\/]*|careers?|cart|account|feed|rss)\/?$|\.(?:jpe?g|png|gif|webp|svg|pdf|zip|xml|mp4)$/i';
const NOT_TITLE = '/^(?:続きを読む|もっと(?:見る|読む)|詳しく(?:見る|はこちら)?|詳細(?:を見る)?|一覧(?:を見る|へ)?|read (?:more|article|the .*)|learn more|view (?:more|all|.*project)|see (?:more|all)|more)\W*$/i';
const HEADING = '/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i';
const TITLE_CLASS = '/<(p|div|span|dd|dt)\b[^>]*\bclass=["\'][^"\']*(?:title|ttl|headline|heading)[^"\']*["\'][^>]*>([\s\S]*?)<\/\1>/i';
const BLOCK = '/<\/?(?:p|div|li|ul|dl|dt|dd|br|header|section|figure|figcaption|time)\b[^>]*>/i';

function escape_xml($s)
{
    return str_replace(['&', '<', '>', '"'], ['&amp;', '&lt;', '&gt;', '&quot;'], $s);
}

function decode_url($s)
{
    return str_replace('&quot;', '"', preg_replace('/&amp;|&#0?38;|&#x26;/i', '&', trim($s)));
}

// 文字参照(&amp; など)は残す。画面側が RSS の本文と同じように HTML として読むため
function text_of($html)
{
    $text = preg_replace('/<\/?(?:wbr|b|i|em|strong|mark)\b[^>]*>/i', '', $html);
    // JS の \s に合わせ、改行しない空白と全角の空白も空白とみなす
    return trim(preg_replace('/(?:\s|\xC2\xA0|\xE3\x80\x80)+/', ' ', preg_replace('/<[^>]*>/', ' ', $text)));
}

function length_of($text)
{
    return (int) preg_match_all('/./us', preg_replace('/&#?\w+;/', 'x', $text));
}

function tag_attr($tag, $name)
{
    if (!preg_match('/\s' . $name . '\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'>]+))/i', $tag, $m)) {
        return '';
    }
    return end($m);
}

function to_iso($year, $month, $day, $now)
{
    // 2月31日などのありえない日付と、イベントの開催日などの先の日付は使わない
    if (!checkdate((int) $month, (int) $day, (int) $year)) {
        return '';
    }
    $time = gmmktime(0, 0, 0, (int) $month, (int) $day, (int) $year);
    return $time > $now + 86400 ? '' : gmdate('Y-m-d', $time);
}

function month_number($name)
{
    return array_search(strtolower($name), MONTHS, true) + 1;
}

function find_date($html, $now, $last = false)
{
    preg_match_all('/<time\b[^>]*>/i', $html, $times);
    $tag = $last ? end($times[0]) : reset($times[0]);
    $datetime = $tag ? trim(tag_attr($tag, 'datetime')) : '';
    if (preg_match('/^20\d\d-\d\d-\d\dT[\d:.]+(?:Z|[+-]\d\d:?\d\d)$/i', $datetime)) {
        $time = strtotime($datetime);
        if ($time !== false && $time <= $now + 86400) {
            return gmdate('Y-m-d\TH:i:s.000\Z', $time);
        }
    }
    preg_match_all('/' . DATE_PATTERN . '/i', $datetime . ' ' . text_of($html), $all, PREG_SET_ORDER);
    $found = [];
    foreach ($all as $m) {
        if ($m[1] !== '') {
            $found[] = to_iso($m[1], $m[2], $m[3], $now);
        } elseif ($m[4] !== '') {
            $found[] = to_iso($m[6], month_number($m[4]), $m[5], $now);
        } else {
            $found[] = to_iso($m[9], month_number($m[8]), $m[7], $now);
        }
    }
    $found = array_values(array_filter($found));
    return $found ? ($last ? end($found) : $found[0]) : '';
}

function date_in_path($path, $now)
{
    return preg_match('#/(20\d\d)[/-](\d\d)[/-](\d\d)(?!\d)#', $path, $m) ? to_iso($m[1], $m[2], $m[3], $now) : '';
}

// リンクの中に日付・分類・題名・説明が並んでいるときは、題名らしい長さの最初のものを選ぶ
function main_text($inner)
{
    $edge = '/^' . SEPARATORS . '(?:' . DATE_PATTERN . ')' . SEPARATORS
        . '|' . SEPARATORS . '(?:' . DATE_PATTERN . ')' . SEPARATORS . '$|^(?:·|・|\|)\s*/i';
    $longest = '';
    foreach (preg_split(BLOCK, $inner) as $html) {
        $text = trim(preg_replace($edge, '', text_of($html)));
        if ($text === '' || preg_match(NOT_TITLE, $text)) {
            continue;
        }
        $length = length_of($text);
        if ($length >= (preg_match('/[ぁ-んァ-ヶ一-龠]/u', $text) ? 8 : 12)) {
            return $text;
        }
        if ($length > length_of($longest)) {
            $longest = $text;
        }
    }
    return $longest;
}

// 見出し(3) → クラス名が title などの要素(2) → リンクの文字(1) → 画像の説明など(0) の順に信用する
function find_title($tag, $inner, $before)
{
    if (preg_match(HEADING, $inner, $m) && ($heading = text_of($m[1])) !== '') {
        return [$heading, 3];
    }
    $text = main_text($inner);
    if ($text !== '' && preg_match('/<h[1-6]\b[^>]*>(?:\s|<[a-z][^>]*>)*$/i', substr($before, -400))) {
        return [$text, 3];
    }
    if (preg_match(TITLE_CLASS, $inner, $m) && ($titled = text_of($m[2])) !== '') {
        return [$titled, 2];
    }
    if ($text !== '') {
        return [$text, 1];
    }
    $img = preg_match('/<img\b[^>]*>/i', $inner, $m) ? $m[0] : '';
    return [text_of(tag_attr($tag, 'aria-label') ?: (tag_attr($tag, 'title') ?: tag_attr($img, 'alt'))), 0];
}

function find_summary($inner, $title)
{
    preg_match_all('/<p\b[^>]*>([\s\S]*?)<\/p>/i', $inner, $m);
    foreach ($m[1] as $html) {
        $text = text_of($html);
        if ($text !== $title && length_of($text) >= 30) {
            return $text;
        }
    }
    return '';
}

// ./ や ../、?id=1 だけの書き方も絶対 URL にする。http/https 以外(mailto: など)は ''
function absolute_url($href, $base)
{
    if (preg_match('/^[a-z][a-z0-9+.-]*:/i', $href) && !preg_match('#^https?://#i', $href)) {
        return '';
    }
    $href = preg_replace('/#.*$/s', '', $href);
    if ($href === '' || $href[0] === '?') {
        $href = preg_replace('/\?.*$/s', '', $base) . $href;
    }
    $url = resolve_url($href, $base);
    $p = parse_url($url);
    if (!$p || empty($p['host'])) {
        return '';
    }
    $path = isset($p['path']) ? $p['path'] : '/';
    if (strpos($path, '/.') !== false) {
        $parts = [];
        foreach (explode('/', $path) as $part) {
            if ($part === '..') {
                count($parts) > 1 && array_pop($parts);
            } elseif ($part !== '.') {
                $parts[] = $part;
            }
        }
        $path = implode('/', $parts);
    }
    $path = preg_replace_callback('/[^\x21-\x7e]/', function ($m) {
        return rawurlencode($m[0]);
    }, $path);
    return strtolower($p['scheme']) . '://' . strtolower($p['host']) . (isset($p['port']) ? ':' . $p['port'] : '')
        . $path . (isset($p['query']) ? '?' . $p['query'] : '');
}

function find_image($inner, $base)
{
    preg_match_all('/<img\b[^>]*>/i', $inner, $m);
    foreach ($m[0] as $tag) {
        foreach (['data-src', 'data-lazy-src', 'src', 'srcset'] as $name) {
            $src = preg_split('/\s/', decode_url(tag_attr($tag, $name)))[0];
            $url = $src === '' ? '' : absolute_url($src, $base);
            if ($url !== '') {
                return $url;
            }
        }
    }
    return '';
}

function bare_host($host)
{
    return preg_replace('/^www\./', '', strtolower($host));
}

function same_site($a, $b)
{
    $a = '.' . bare_host($a);
    $b = '.' . bare_host($b);
    return substr($a, -strlen($b)) === $b || substr($b, -strlen($a)) === $a;
}

function path_of($url)
{
    $path = parse_url($url, PHP_URL_PATH);
    return $path ? $path : '/';
}

function path_key($url)
{
    return bare_host(parse_url($url, PHP_URL_HOST)) . rtrim(path_of($url), '/');
}

// /news/policy に「Policy」と書いたリンクは、記事ではなく分類の一覧とみなす
function is_category($path, $title)
{
    $end = '/' . strtolower($title);
    return preg_match('/^[\w-]+$/', $title) && substr(rtrim(strtolower($path), '/'), -strlen($end)) === $end;
}

function collect_items($html, $base, $now)
{
    $items = [];
    $baseQuery = parse_url($base, PHP_URL_QUERY);
    $baseKey = path_key($base) . ($baseQuery ? '?' . $baseQuery : '');
    // <a で区切り、リンクの中身と、次のリンクまでの間(日付がよく書かれる)に分ける
    $chunks = preg_split('/<a(?=\s)/i', $html);
    $before = array_shift($chunks);
    foreach ($chunks as $chunk) {
        $tag = preg_match('/^(?:[^>"\']++|"[^"]*"|\'[^\']*\')*+>/', $chunk, $m) ? $m[0] : '';
        $close = preg_match('/<\/a\s*>/i', $chunk, $m, PREG_OFFSET_CAPTURE) ? $m[0][1] : -1;
        $gapBefore = $before;
        $gapAfter = $close === -1 ? '' : substr($chunk, $close);
        // 分類などの記事でないリンクは、日付と記事の間にあってもないものとして読む
        $before = substr($gapBefore . $gapAfter, -1500);
        if ($tag === '' || $close < strlen($tag)) {
            continue;
        }
        $link = absolute_url(decode_url(tag_attr(' ' . $tag, 'href')), $base);
        if ($link === '' || !same_site(parse_url($link, PHP_URL_HOST), parse_url($base, PHP_URL_HOST))) {
            continue;
        }
        $path = path_of($link);
        $query = (string) parse_url($link, PHP_URL_QUERY);
        $query = $query !== '' && !preg_match('/^(?:utm_|ref=)/i', $query) ? '?' . $query : '';
        $key = path_key($link) . $query;
        if ($key === $baseKey || ($path === '/' && $query === '') || preg_match(NOT_ARTICLE, $path)) {
            continue;
        }

        $inner = substr($chunk, strlen($tag), $close - strlen($tag));
        list($title, $rank) = find_title($tag, $inner, $gapBefore);
        if (is_category($path, $title)) {
            continue;
        }
        $before = $gapAfter;

        $item = isset($items[$key]) ? $items[$key] : [
            'link' => $link,
            'path' => $path,
            'title' => '',
            'rank' => -1,
            'summary' => '',
            'image' => '',
            'inside' => '',
            'before' => find_date(substr($gapBefore, -1500), $now, true),
            'after' => '',
        ];
        if ($rank > $item['rank'] && length_of($title) >= 4 && !preg_match(NOT_TITLE, $title)) {
            $item['title'] = $title;
            $item['rank'] = $rank;
        }
        $item['summary'] = $item['summary'] ?: ($rank >= 1 ? find_summary($inner, $title) : '');
        $item['image'] = $item['image'] ?: find_image($inner, $base);
        $item['inside'] = $item['inside'] ?: find_date($inner, $now);
        $item['after'] = find_date(substr($gapAfter, 0, 1500), $now) ?: $item['after'];
        $items[$key] = $item;
    }
    return array_values(array_filter($items, function ($i) {
        return $i['title'] !== '';
    }));
}

function parent_path($path)
{
    return preg_replace('/[^\/]*$/', '', rtrim($path, '/'));
}

function extract_articles($html, $base, $now)
{
    $body = preg_replace('/<!--[\s\S]*?-->/', '', substr($html, 0, MAX_HTML));
    $body = preg_replace('/<(script|style|svg|nav|footer|noscript|template)\b[\s\S]*?<\/\1\s*>/i', ' ', (string) $body);
    $items = collect_items((string) $body, $base, $now);

    // /news/ のような一覧ページなら、その下のページと、日付のある見出しだけを記事とみなす
    $dir = preg_replace('/\/?(?:index\.\w+)?$/', '/', path_of($base), 1);
    $isUnder = function ($i) use ($dir) {
        return strpos($i['path'], $dir) === 0;
    };
    if ($dir !== '/' && count(array_filter($items, $isUnder)) >= MIN_ITEMS) {
        $items = array_filter($items, function ($i) use ($isUnder) {
            return $isUnder($i) || ($i['rank'] >= 2 && ($i['before'] || $i['after']));
        });
    }

    // 日付はリンクの前に書くサイトと後に書くサイトがあるので、多く見つかるほうを使う
    $side = count(array_filter(array_column($items, 'before'))) > count(array_filter(array_column($items, 'after')))
        ? 'before'
        : 'after';
    foreach ($items as &$item) {
        $item['date'] = $item['inside'] ?: (date_in_path($item['path'], $now) ?: $item[$side]);
    }
    unset($item);

    // 見出しか日付のあるリンクを記事とみなす。少なければ、同じ階層に3つ以上並ぶリンクで補う
    $strong = array_filter($items, function ($i) {
        return $i['rank'] >= 2 || $i['date'];
    });
    if (count($strong) >= MIN_ITEMS) {
        return array_slice($strong, 0, MAX_ITEMS);
    }
    $long = array_filter($items, function ($i) {
        return length_of($i['title']) >= 8;
    });
    $siblings = array_count_values(array_map('parent_path', array_column($long, 'path')));
    return array_slice(array_filter($long, function ($i) use ($siblings) {
        $parent = parent_path($i['path']);
        return $parent !== '/' && $siblings[$parent] >= MIN_ITEMS;
    }), 0, MAX_ITEMS);
}

// 記事が読み取れなければ null
function page_to_feed($html, $url, $now = null)
{
    // 日本の古いサイトは Shift_JIS などのことがあるので UTF-8 にそろえる
    if (
        preg_match('/charset=["\']?([\w-]+)/i', substr($html, 0, 8192), $charset) &&
        !preg_match('/^utf-?8$/i', $charset[1]) &&
        function_exists('mb_convert_encoding')
    ) {
        try {
            $html = @mb_convert_encoding($html, 'UTF-8', $charset[1]) ?: $html;
        } catch (Throwable $e) {
            // 知らない文字コード名なら、そのまま読む
        }
    }
    $items = extract_articles($html, $url, $now === null ? time() : $now);
    if (!$items) {
        return null;
    }
    $title = '';
    preg_match_all('/<meta\b[^>]*>/i', $html, $metas);
    foreach ($metas[0] as $tag) {
        if (strtolower(tag_attr($tag, 'property')) === 'og:site_name') {
            $title = tag_attr($tag, 'content');
            break;
        }
    }
    if ($title === '' && preg_match('/<title\b[^>]*>([^<]*)<\/title>/i', $html, $m)) {
        $title = text_of($m[1]);
    }
    $entries = '';
    foreach ($items as $i) {
        $entries .= '<item><title>' . escape_xml($i['title']) . '</title><link>' . escape_xml($i['link']) . '</link>'
            . ($i['date'] ? '<pubDate>' . $i['date'] . '</pubDate>' : '')
            . ($i['summary'] ? '<description>' . escape_xml($i['summary']) . '</description>' : '')
            . ($i['image'] ? '<enclosure type="image/*" url="' . escape_xml($i['image']) . '"/>' : '')
            . "</item>\n";
    }
    return '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
        . '<rss version="2.0"><channel><title>' . escape_xml($title) . '</title><link>' . escape_xml($url)
        . "</link><generator>signal-page</generator>\n" . $entries . "</channel></rss>\n";
}
