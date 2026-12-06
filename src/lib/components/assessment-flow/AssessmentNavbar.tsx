import Image from 'next/image';
import { toast } from 'sonner';

type AssessmentNavbarProps = {
    candidateName: string;
};

export default function AssessmentNavbar({ candidateName }: AssessmentNavbarProps) {
    const handleCopyAdminEmail = async () => {
        try {
            // TODO: replace with the assessment's actual administrator once available
            await navigator.clipboard.writeText('p.fontenot@northeastern.edu');
            toast.success('Administrator’s email copied to clipboard', { duration: 3000 });
        } catch {
            toast.error('Failed to copy email to clipboard');
        }
    };

    return (
        <header className="border-sarge-gray-200 bg-background flex h-[var(--navbar-height)] items-center justify-between border-b px-4">
            <Image
                src="/Sarge_logo.svg"
                alt="Sarge Logo"
                width={85}
                height={35}
                className="shrink-0 object-contain object-left"
                priority
            />
            <div className="text-sarge-gray-700 flex items-center gap-2 text-sm">
                <span>{candidateName}</span>
                <span
                    role="button"
                    tabIndex={0}
                    onClick={handleCopyAdminEmail}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleCopyAdminEmail();
                        }
                    }}
                    className="text-sarge-primary-500 cursor-pointer hover:underline"
                >
                    Not you?
                </span>
            </div>
        </header>
    );
}
