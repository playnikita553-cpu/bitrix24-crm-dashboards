<?php
/**
 * Лёгкий помощник для вызова REST Битрикс24 с сервера.
 *
 * Виджеты-плитки данные тянут на клиенте через BX24.js, поэтому серверу
 * нужен REST лишь на установке — для регистрации мест встройки (placement.bind).
 */

/**
 * Вызвать REST-метод портала Битрикс24.
 *
 * @param string $domain  Адрес портала, например acme.bitrix24.ru
 * @param string $method  Метод REST, например placement.bind
 * @param array  $params  Параметры метода
 * @param string $authId  Токен доступа (AUTH_ID из события установки)
 * @return array          Раскодированный ответ ['result' => ...] либо ['error' => ...]
 */
function b24_call(string $domain, string $method, array $params, string $authId): array
{
    $params['auth'] = $authId;
    $url = 'https://' . $domain . '/rest/' . $method;

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => http_build_query($params),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_TIMEOUT        => 20,
        CURLOPT_HTTPHEADER     => ['Accept: application/json'],
    ]);

    $raw  = curl_exec($ch);
    $errn = curl_errno($ch);
    $err  = curl_error($ch);
    curl_close($ch);

    if ($errn !== 0) {
        return ['error' => 'curl_error', 'error_description' => $err];
    }

    $data = json_decode($raw, true);
    if (!is_array($data)) {
        return ['error' => 'bad_response', 'error_description' => (string) $raw];
    }

    return $data;
}

/**
 * Достать адрес портала из данных события установки/виджета.
 */
function b24_domain_from_request(array $req): string
{
    $domain = $req['DOMAIN'] ?? ($_GET['DOMAIN'] ?? '');
    // Защита от подмены: оставляем только допустимые символы домена.
    return preg_replace('/[^a-z0-9.\-]/i', '', (string) $domain);
}
