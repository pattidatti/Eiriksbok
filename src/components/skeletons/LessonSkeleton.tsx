import { Skeleton } from '../Skeleton';

/** Samme oppsett som artikkelen (ArticleHeader + tekst + sidefelt), så siden ikke hopper. */
export function LessonSkeleton() {
    return (
        <div className="flex flex-col gap-10 pt-1 pb-18">
            <div className="grid items-center gap-x-12 gap-y-5 lg:grid-cols-2">
                <Skeleton className="aspect-video w-full rounded-flate lg:order-2" />
                <div className="flex flex-col gap-4">
                    <Skeleton className="h-12 w-4/5" />
                    <Skeleton className="h-5 w-1/2" />
                </div>
            </div>
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
                <div className="flex max-w-3xl flex-col gap-8">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex flex-col gap-4">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                        </div>
                    ))}
                </div>
                <div className="hidden flex-col gap-4 lg:flex">
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-40 w-full rounded-flate" />
                </div>
            </div>
        </div>
    );
}
