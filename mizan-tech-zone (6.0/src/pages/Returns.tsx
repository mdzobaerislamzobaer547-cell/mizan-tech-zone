import React from 'react';
import { RefreshCcw, ShieldCheck, Clock, Truck } from 'lucide-react';

const Returns = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="bg-bg-card border border-border-subtle rounded-[2rem] p-8 md:p-12">
        <h1 className="text-3xl font-bold text-text-main mb-8 tracking-tight">Return & <span className="text-primary">Refund Policy</span></h1>
        
        <div className="space-y-8 text-text-muted leading-relaxed">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="bg-bg-input p-6 rounded-2xl border border-border-subtle">
              <Clock className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-text-main font-bold mb-2">7-Day Return</h3>
              <p className="text-sm">Request a return within 7 days of receiving your order for defective items.</p>
            </div>
            <div className="bg-bg-input p-6 rounded-2xl border border-border-subtle">
              <ShieldCheck className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-text-main font-bold mb-2">Quality Guarantee</h3>
              <p className="text-sm">All products are inspected for quality before being shipped to you.</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-main mb-3">1. Eligibility for Returns</h2>
            <p>
              To be eligible for a return, your item must be unused and in the same condition that you received it. It must also be in the original packaging. Returns are accepted for:
            </p>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              <li>Defective or damaged products</li>
              <li>Incorrect items received</li>
              <li>Products not matching the description</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-main mb-3">2. Return Process</h2>
            <p>
              To initiate a return, please contact our support team at <span className="text-primary">mijantechzone@gmail.com</span> with your order number and photos of the product. Once approved, you will receive instructions on how to send the item back to us.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-main mb-3">3. Refunds</h2>
            <p>
              Once your return is received and inspected, we will notify you of the approval or rejection of your refund. If approved, your refund will be processed, and a credit will automatically be applied to your original method of payment within 5-7 business days.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-main mb-3">4. Shipping Costs</h2>
            <p>
              You will be responsible for paying for your own shipping costs for returning your item unless the item is defective or incorrect. Shipping costs are non-refundable.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-main mb-3">5. Non-Returnable Items</h2>
            <p>
              Certain types of items cannot be returned, such as personalized products, software, or items on clearance sale.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Returns;
