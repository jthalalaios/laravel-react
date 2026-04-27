<?php

namespace App\Http\Resources\auth;

use App\Http\Resources\BaseResource;

class AuthResource extends BaseResource
{
    protected array $extra = [];

    public function withExtra(array $extra): static
    {
        $this->extra = $extra;
        return $this;
    }

    public function toArray($request): array
    {
        return array_merge(
            [
                'user' => [
                    'id'                => $this->id,
                    'name'              => $this->name,
                    'email'             => $this->email,
                    'email_verified_at' => $this->email_verified_at,
                ],
            ],
            $this->extra
        );
    }
}
