import { Skeleton } from '../Skeleton';

/** Samme oppsett som artikkelen (ArticleHeader + tekst + sidefelt), så siden ikke hopper. */
export function LessonSkeleton() {
    return (
        <div className="flex flex-col gap-10 pb-18">
            <div data-hero className="-mt-4 mx-[calc(50%-50vw)]">
                <Skeleton className="h-[clamp(13rem,40vh,30rem)] lg:h-[clamp(14rem,55vh,30rem)] w-full" />
                <div className="mx-auto flex max-w-side flex-col gap-4 px-4 pt-6 sm:px-6">
                    <Skeleton className="h-12 w-2/5" />
                    <Skeleton className="h-5 w-1/4" />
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
