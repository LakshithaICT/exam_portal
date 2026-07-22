<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('question_analytics', function (Blueprint $table) {
            $table->id();
            $table->string('question_id');
            $table->text('question_text');
            $table->string('domain');
            $table->string('difficulty');
            $table->integer('times_answered')->default(0);
            $table->integer('times_correct')->default(0);
            $table->float('correct_rate')->default(0);
            $table->integer('avg_time_spent')->default(0);
            $table->float('discrimination_index')->default(0);
            $table->json('answer_distribution')->default('[]');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('question_analytics');
    }
};
