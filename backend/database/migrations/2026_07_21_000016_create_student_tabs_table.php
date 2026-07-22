<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_tabs', function (Blueprint $table) {
            $table->id();
            $table->string('student_id');
            $table->string('url');
            $table->string('title');
            $table->boolean('is_suspicious')->default(false);
            $table->timestamp('timestamp');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_tabs');
    }
};
