import { Construction } from 'lucide-react';

// Honest placeholder: states clearly that the module is not built yet.
export default function ComingSoon({ title, step }: { title: string; step: string }) {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">{title}</h1>
      <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-[#121214] p-12 text-center">
        <Construction className="mb-3 h-10 w-10 text-gray-400" />
        <p className="font-medium">The {title} module is not implemented yet.</p>
        <p className="mt-1 text-sm text-gray-500">It will be built in {step}.</p>
      </div>
    </div>
  );
}
