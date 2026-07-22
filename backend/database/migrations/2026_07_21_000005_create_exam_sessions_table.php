<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('schedule_id');
            $table->string('exam_title');
            $table->string('student_id');
            $table->string('student_name');
            $table->string('status')->default('not-started');
            $table->integer('score')->nullable();
            $table->boolean('passed')->nullable();
            $table->string('started_at')->nullable();
            $table->string('completed_at')->nullable();
            $table->integer('duration')->nullable();
            $table->json('answers')->default('{}');
            $table->json('flags')->nullable();
            $table->integer('warnings')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_sessions');
    }
};
