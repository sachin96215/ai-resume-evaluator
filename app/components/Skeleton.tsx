export const Skeleton = ({ className }: { className?: string }) => {
    return (
        <div className={`animate-pulse bg-gray-200 rounded-xl ${className}`}></div>
    )
}

export const ResumeSkeleton = () => {
    return (
        <div className="flex flex-col gap-8 h-[560px] w-full lg:w-[450px] xl:w-[490px] bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex flex-row gap-2 justify-between min-h-[110px] max-sm:flex-col items-center max-md:justify-center max-md:items-center">
                <div className="flex flex-col gap-3 w-1/2 max-sm:w-full max-sm:items-center">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                </div>
                <div className="flex-shrink-0">
                    <Skeleton className="h-[90px] w-[90px] rounded-full" />
                </div>
            </div>
            <Skeleton className="w-full h-full mt-4" />
        </div>
    )
}
