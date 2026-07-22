<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_schedules', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->text('description');
            $table->string('exam_type');
            $table->string('scheduled_date');
            $table->string('scheduled_time');
            $table->integer('duration_minutes');
            $table->integer('total_questions');
            $table->integer('passing_score');
            $table->json('assigned_student_ids');
            $table->json('assigned_question_ids');
            $table->string('status')->default('scheduled');
            $table->string('created_by');
            $table->string('created_at_date');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_schedules');
    }
};
