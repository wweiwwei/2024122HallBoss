import { Dispatcher } from "../Framework/Events/Dispatcher";
import WindowHelper from "./WindowHelper";
import { DialogueTbl } from "../tblDataManager/DialogueTbl";
import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";

export default class DialogueHelper {
    private static _instance: DialogueHelper;

    public static get s_instance(): DialogueHelper {
        if (!DialogueHelper._instance) {
            DialogueHelper._instance = new DialogueHelper();
        }
        return DialogueHelper._instance;
    }

    private dialogueData: DialogueData;

    constructor() {
        let tbls = GameDataManager.s_instance.getConfigPool().getAllDialogueTbl();
        this.dialogueData = new DialogueData();
        Object.keys(tbls).forEach((id: string) => {
            let tbl: DialogueTbl = tbls[id];
            if (tbl.TriggerCondition[0] == 0) {
                this.dialogueData.level.push(tbl);
            } else if (tbl.TriggerCondition[0] == 1) {
                if (this.dialogueData.facility[tbl.TriggerCondition[1]] == null) {
                    this.dialogueData.facility[tbl.TriggerCondition[1]] = [];
                }
                this.dialogueData.facility[tbl.TriggerCondition[1]].push(tbl);
            } else if (tbl.TriggerCondition[0] == 2) {
                if (this.dialogueData.formula[tbl.TriggerCondition[1]] == null) {
                    this.dialogueData.formula[tbl.TriggerCondition[1]] = [];
                }
                this.dialogueData.formula[tbl.TriggerCondition[1]].push(tbl);
            } else if (tbl.TriggerCondition[0] == 3) {
                this.dialogueData.mission[tbl.TriggerCondition[1]] = tbl;
            } else if (tbl.TriggerCondition[0] == 4) {
                this.dialogueData.science[tbl.TriggerCondition[1]] = tbl;
            } else if (tbl.TriggerCondition[0] == 5) {
                this.dialogueData.title[tbl.TriggerCondition[1]] = tbl;
            } else if (tbl.TriggerCondition[0] == 6) {
                this.dialogueData.forceGuide[tbl.TriggerCondition[1]] = tbl;
            } else if (tbl.TriggerEvent.length > 0) {
                Dispatcher.addEventListener(tbl.TriggerEvent, this.onEvent, this);
                this.dialogueData.event.push(tbl);
            }
        });
    }

    levelUp() {
        let level = PlayerManager.s_instance.getLevel();
        let tbl = this.dialogueData.level.find(table => table.TriggerCondition[1] == level);
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", null, [tbl.id]);
        }
    }

    facilityLevelUp(id: number, level: number) {
        if (this.dialogueData.facility[id] == null) return;
        let tbl = this.dialogueData.facility[id].find(table => table.TriggerCondition[2] == level);
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", null, [tbl.id]);
        }
    }

    formulaLevelUp(id: number, level: number) {
        if (this.dialogueData.formula[id] == null) return;
        let tbl = this.dialogueData.formula[id].find(table => table.TriggerCondition[2] == level);
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", null, [tbl.id]);
        }
    }

    missionFinish(id: number, closeFunc?: Function) {
        let tbl = this.dialogueData.mission[id];
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", closeFunc, [tbl.id]);
            return true;
        }
        return false;
    }

    scienceFinish(id: number, closeFunc?: Function) {
        let tbl = this.dialogueData.science[id];
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", closeFunc, [tbl.id]);
            return true;
        }
        return false;
    }

    titleFinsih(id: number, closeFunc?: Function) {
        let tbl = this.dialogueData.title[id];
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", closeFunc, [tbl.id]);
            return true;
        }
        return false;
    }

    onEvent(event: string) {
        let tbl = this.dialogueData.event.find(table => table.TriggerEvent == event);
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", null, [tbl.id]);
        }
    }

    forceGuideEnd(id: number) {
        let tbl = this.dialogueData.forceGuide[id];
        if (tbl != null) {
            WindowHelper.s_instance.openWnd("Dialog", null, [tbl.id]);
            return true;
        }
        return false;
    }
}

class DialogueData {
    constructor(
        public level: Array<DialogueTbl> = [],
        public facility: { [id: number]: Array<DialogueTbl> } = {},
        public formula: { [id: number]: Array<DialogueTbl> } = {},
        public mission: { [id: number]: DialogueTbl } = {},
        public science: { [id: number]: DialogueTbl } = {},
        public title: { [id: number]: DialogueTbl } = {},
        public forceGuide: { [id: number]: DialogueTbl } = {},
        public event: Array<DialogueTbl> = [],
    ) { }
}