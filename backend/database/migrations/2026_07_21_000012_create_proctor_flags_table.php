<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proctor_flags', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('session_id');
            $table->string('student_id');
            $table->string('student_name');
            $table->string('exam_title');
            $table->string('flag_type');
            $table->text('message');
            $table->string('timestamp');
            $table->string('severity');
            $table->boolean('dismissed')->default(false);
            $table->string('dismissed_by')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proctor_flags');
    }
};
