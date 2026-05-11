<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('loans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->enum('loan_type', ['Personal', 'Home', 'Car', 'Education', 'Business']);
            $table->decimal('principal', 15, 2);
            $table->decimal('interest_rate', 5, 2); // e.g., 10.50%
            $table->integer('tenure_months');
            $table->decimal('monthly_emi', 15, 2);
            $table->decimal('total_interest', 15, 2);
            $table->decimal('total_payable', 15, 2);
            $table->decimal('amount_paid', 15, 2)->default(0.00);
            $table->decimal('outstanding_balance', 15, 2);
            $table->enum('status', ['Pending', 'Approved', 'Rejected', 'Active', 'Closed', 'Defaulted'])->default('Pending');
            $table->timestamp('disbursed_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('loans');
    }
};
