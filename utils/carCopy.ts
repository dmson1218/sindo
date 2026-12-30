export interface CopyProgress {
    completed: ReadonlySet<number>;
    pending: number | null;
    next: number;
}

export const initialProgress: CopyProgress = { completed: new Set(), pending: null, next: 0 };

export async function copyCarStep(
    progress: CopyProgress,
    index: number,
    write: () => Promise<boolean>,
    update: (state: CopyProgress) => void,
) {
    const completed = new Set(progress.completed);
    completed.delete(index);
    update({ completed, pending: index, next: index });

    const success = await write().catch(() => false);
    update({
        completed: success ? new Set(completed).add(index) : completed,
        pending: null,
        next: success ? index + 1 : index,
    });
    return success;
}
