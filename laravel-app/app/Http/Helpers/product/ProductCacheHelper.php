<?php

namespace App\Http\Helpers\product;

class ProductCacheHelper
{
    private const TTL = 300; // 5 minutes

    public static function rememberProduct(int $id, callable $callback): mixed
    {
        return cache()->store('redis')->remember("product:{$id}", self::TTL, $callback);
    }

    public static function rememberProductList(array $params, callable $callback): mixed
    {
        $cache_key = 'products:list:' . md5(json_encode($params));
        return cache()->store('redis')->tags(['products:list'])->remember($cache_key, self::TTL, $callback);
    }

    public static function rememberUserProducts(int $user_id, array $params, callable $callback): mixed
    {
        $cache_key = "user:{$user_id}:products:" . md5(json_encode($params));
        return cache()->store('redis')->tags(["user:{$user_id}:products"])->remember($cache_key, self::TTL, $callback);
    }

    public static function forgetProductCache(int $id): void
    {
        cache()->store('redis')->forget("product:{$id}");
    }

    public static function forgetUserProductsCache(int $user_id): void
    {
        cache()->store('redis')->tags(["user:{$user_id}:products"])->flush();
    }

    public static function invalidateProductListCache(): void
    {
        cache()->store('redis')->tags(['products:list'])->flush();
    }
}
