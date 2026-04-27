<?php

namespace App\Http\Helpers\product;

class ProductCacheHelper
{
    private const TTL = 300; // 5 minutes

    public static function rememberProductList(array $params, callable $callback): mixed
    {
        $cache_key = 'products:list:' . md5(json_encode($params));
        return cache()->store('redis')->tags(['products:list'])->remember($cache_key, self::TTL, $callback);
    }

    public static function invalidateProductListCache(): void
    {
        cache()->store('redis')->tags(['products:list'])->flush();
    }
}
