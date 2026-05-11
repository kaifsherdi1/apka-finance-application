<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('emi_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('loan_id')->constrained('loans')->onDelete('cascade');
            $table->integer('installment_number');
            $table->date('due_date');
            $table->decimal('principal_component', 15, 2);
            $table->decimal('interest_component', 15, 2);
            $table->decimal('emi_amount', 15, 2);
            $table->decimal('penalty', 15, 2)->default(0.00);
            $table->enum('status', ['Pending', 'Paid', 'Overdue', 'Waived'])->default('Pending');
            $table->timestamp('paid_at')->nullable();
            $table->unsignedBigInteger('transaction_id')->nullable()->index(); // Indexed link to transactions table
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('emi_schedules');
    }
};
