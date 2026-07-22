<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('time_policies', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->text('description');
            $table->string('exam_type');
            $table->integer('base_duration_minutes');
            $table->integer('extended_duration_minutes')->nullable();
            $table->integer('grace_period_minutes');
            $table->integer('allowed_start_window_minutes');
            $table->boolean('auto_submit_on_time_up');
            $table->string('created_at_date');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('time_policies');
    }
};
