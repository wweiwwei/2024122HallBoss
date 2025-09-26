import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FlowerAddBtn extends BaseComp {
    private click_cb: Function = null;
    public btnid: number = null;
    public floor: number = null;
    public blockpos: [number, number] = null;
    init(blockpos: [number, number], floor: number, btnid: number, click_cb: Function) {
        this.blockpos = blockpos
        this.floor = floor
        this.btnid = btnid
        this.click_cb = click_cb
    }
    clickHandler() {
        if (this.click_cb) {
            this.click_cb(this.floor, this.btnid)
        }
    }
}