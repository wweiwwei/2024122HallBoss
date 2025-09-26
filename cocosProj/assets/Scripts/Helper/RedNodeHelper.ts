import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import { Dispatcher } from "../Framework/Events/Dispatcher";

export default class RedNodeHelper {

    private static _instance: RedNodeHelper;

    public static get s_instance(): RedNodeHelper {
        if (!RedNodeHelper._instance) {
            RedNodeHelper._instance = new RedNodeHelper();
        }
        return RedNodeHelper._instance;
    }

    private newEmployeeTip: number[] = [];

    IsNewEmployeeTip(id: number) {
        return this.newEmployeeTip.indexOf(id) > -1;
    }

    removeNewEmployeeTip(id: number) {
        const index = this.newEmployeeTip.indexOf(id);
        if (index > -1) {
            this.newEmployeeTip.splice(index, 1);
        }
    }

    addNewEmployeeTip(id: number) {
        this.newEmployeeTip.push(id);
        Dispatcher.dispatchEvent(EventName.showNewEmployeeTip);
    }

    IsNewEmployeeRedDot() {
        return this.newEmployeeTip.length > 0;
    }


}
