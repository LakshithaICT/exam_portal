<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('awarded_certifications', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('cert_id');
            $table->string('student_id');
            $table->string('student_name');
            $table->string('cert_title');
            $table->string('awarded_date');
            $table->string('expires_at');
            $table->integer('score');
            $table->text('badge_svg')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('awarded_certifications');
    }
};
