<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proctor_assignments', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('proctor_id');
            $table->string('student_id');
            $table->string('student_name');
            $table->string('exam_title');
            $table->string('session_id');
            $table->string('status')->default('active');
            $table->timestamp('started_at');
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('proctor_assignments');
    }
};
