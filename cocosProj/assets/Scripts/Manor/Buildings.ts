import WindowHelper from "../../Scripts/Helper/WindowHelper";

/**
 * 场景建筑物
 * 开发者:Dandlly
 */
const { ccclass, property } = cc._decorator;

@ccclass
export default class Buildings extends cc.Component {

    onClick(e, data) {
        const id = Number(data);
        switch (id) {
            case 7201: WindowHelper.s_instance.openWnd("WorkbenchDialog", null, [0]); return;
            case 7202: WindowHelper.s_instance.openWnd("GreenHouseDialog", null); return;
            case 7203: console.log("该功能尚未开发"); return;
        }
    }

}
