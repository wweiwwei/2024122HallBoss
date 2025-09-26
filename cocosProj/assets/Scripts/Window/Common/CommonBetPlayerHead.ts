import { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import CommonPlayerHead from "./CommonPlayerHead";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonBetPlayerHead extends CommonPlayerHead {
    @property(cc.Node) win: cc.Node = null;
    @property(cc.Node) lose: cc.Node = null;
    init(data: FriendData, dir: 'left' | 'right', winState: -1 | 0 | 1) {
        if (data) {
            super.initWithFriendData(data)
        }
        this.win.active = winState === 1
        this.lose.active = winState === 0
        this.win.x = Math.abs(this.win.x) * (dir === 'left' ? -1 : 1)
        this.lose.x = Math.abs(this.lose.x) * (dir === 'left' ? -1 : 1)
    }
}
