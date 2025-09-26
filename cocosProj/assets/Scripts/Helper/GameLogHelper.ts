const maxLog = 2000;
const minLog = 1000;
const closeLog = false;

export default class GameLogHelper {

    private static _instance: GameLogHelper;

    public static get s_instance(): GameLogHelper {
        if (!GameLogHelper._instance) {
            GameLogHelper._instance = new GameLogHelper();
        }
        return GameLogHelper._instance;
    }

    private Logs: string[] = [];

    addLog(text: string) {
        if (closeLog) return;
        if (this.Logs.length >= maxLog) {
            this.Logs = this.Logs.slice(minLog);
        }
        this.Logs.push(Date.now() + text);
    }

    getLogs() {
        return this.Logs;
    }

}
