export type MissionType = "science"

export type MissionState = "unfinish" | "finish" | "have_get"

export class Mission {
    id: number;
    progress: number;
    isGet: boolean;
}
