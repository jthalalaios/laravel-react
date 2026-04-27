<?php

namespace App\Http\Controllers\Api;

use App\Http\Helpers\product\ProductCacheHelper;
use App\Http\Controllers\Controller;
use App\Http\Requests\product\StoreRequest;
use App\Http\Resources\product\ProductResource;
use App\Models\Product;

class ProductController extends Controller
{
    public function index()
    {
        $products = ProductCacheHelper::rememberProductList([], fn () => Product::orderBy('created_at', 'desc')->get());

        return (new ProductResource($products))->withMessage(__('product.product_fetch_success'))->response()->setStatusCode(200);
    }

    public function store(StoreRequest $request)
    {
        $validated_data = $request->validated();
        $product = Product::create($validated_data);

        ProductCacheHelper::invalidateProductListCache();

        return (new ProductResource($product))->withMessage(__('product.product_create_success'))->response()->setStatusCode(200);
    }
}
