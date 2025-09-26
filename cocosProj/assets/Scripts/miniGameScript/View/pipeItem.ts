import { Model } from "../Model/Model";
import { PipeLineConst, PipeTypeConst } from "./pipeConst";

const { ccclass, property } = cc._decorator;

@ccclass
export default class pipeItem extends cc.Component {

    @property(cc.Sprite)
    mid: cc.Sprite = null;
    @property(cc.Node)
    circular: cc.Node = null;
    @property(cc.Node)
    arrow: cc.Node = null;
    @property(cc.Sprite)
    pipelineList: cc.Sprite[] = [];
    @property(cc.SpriteAtlas)
    pipeAtlas: cc.SpriteAtlas = null;
    @property(cc.Node)
    opacityBg: cc.Node = null;
    @property(cc.SpriteFrame)
    arrowFrame: cc.SpriteFrame = null;

    x = -1;
    y = -1;
    color = -1;
    colorList = ["#FFEB6B", "#E3E942", "#A2F33D", "#6ABBFF", "#F5B474", "#FF826C", "#F6F6F6", "#C8CACE", "#FFB761", "#FC7CBD", "#D279F6", "#2ADB9A", "#51D1F6", "#AE95FE"];

    onLoad() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.touchStart, this)
    }

    setData(x, y) {
        this.x = x;
        this.y = y;
    }

    touchStart(event) {
        console.log("其实我是碰到的");
        if (this.color == -1) return;
        console.log("其实我是碰到的2");
        // if (Global.USER_INFO.guide && Model.NowColor != this.color) return;
        Model.NowColor = this.color;
        if (Model.TouchColor != this.color) {
            Model.TouchColor = this.color;
            Model.TouchColorNum++
        }
        Model.StartPoint = [this.x, this.y];
        Model.LastMoveType = 0;
        let stepList = Model.TouchStepList[this.color];
        let touchStep = { color: this.color, x: this.x, y: this.y };
        if (stepList && stepList.length == 1) {
            Model.TouchStepList[this.color] = [];
        }
        if (stepList && stepList.length > 1) {
            for (let index = 0; index < GameCtr.NowLevelConf.chipList.length; index++) {
                const chip = GameCtr.NowLevelConf.chipList[index];
                if (chip.color == `${this.color}`) {
                    if (chip.point[0][0] == this.x && chip.point[0][1] == this.y && stepList[0].x != this.x && stepList[0].y != this.y) {
                        GameCtr.cleanList(this.color);
                        return;
                    }
                    if (chip.point[chip.point.length - 1][0] == this.x && chip.point[chip.point.length - 1][1] == this.y
                        && stepList[0].x != this.x && stepList[0].y != this.y) {
                        GameCtr.cleanList(this.color);
                        return;
                    }
                }
            }

        }
        Model.setStep(this.color, this.x, this.y);
        if (stepList && stepList.length >= 2) {
            GameCtr.setStepInMid(stepList, touchStep);
        }
    }

    showCircular() {
        // cc.log(this.color)
        // cc.log(this.colorList[this.color - 1])
        this.circular.getComponent(cc.Sprite).spriteFrame = this.pipeAtlas.getSpriteFrame(`${this.color}_${0}`);
        this.circular.active = true;
    }

    hideCircular() {
        this.circular.active = false;
    }

    setColor(color) {
        this.color = color;
        // cc.log(this.color)
        // cc.log(this.colorList[this.color - 1])
    }

    reSetColor() {
        this.color = -1
    }

    setStuts(type) {//0上 1下 2左 3右
        this.pipelineList[type].node.active = true;
        this.pipelineList[type].spriteFrame = this.pipeAtlas.getSpriteFrame(`${this.color}_${4}`);
    }

    reSetStuts() {
        this.pipelineList.forEach((sprite) => {
            sprite.node.active = false;
        })
    }

    setMidAngle(type, isArrow = false) {//0上 1下 2左 3右 4横 5竖
        let node
        if (isArrow) {
            node = this.arrow;
        } else {
            node = this.mid.node;
        }
        switch (type) {
            case PipeLineConst.topLeft:
                node.angle = 90;
                break;
            case PipeLineConst.topRight:
                node.angle = 0;
                break;
            case PipeLineConst.buttomLeft:
                node.angle = 180;
                break;
            case PipeLineConst.buttomRight:
                node.angle = -90;
                break;
            case PipeLineConst.tran:
                node.angle = 0;
                node.scaleX = -1;
                break;
            case PipeLineConst.vert:
                node.angle = -90;
                node.scaleY = -1;
                break;
            case PipeLineConst.tranRight:
                node.angle = 180;
                node.scaleX = -1;
                break;
            case PipeLineConst.vertTop:
                node.angle = 90;
                node.scaleY = -1;
                break;
        }
    }

    resetAngle() {
        this.mid.node.angle = 0;
        this.mid.node.scaleX = 1;
        this.mid.node.scaleY = 1;
    }

    setMidSprite(type) {//0圆 1管头 2管道 3弯道
        if (this.color != -1 && type <= PipeTypeConst.curve) {
            this.mid.node.opacity = 255;
            this.mid.node.active = true;
            this.mid.spriteFrame = this.pipeAtlas.getSpriteFrame(`${this.color}_${type}`); // 更换图片了
            this.opacityBg.color = new cc.Color().fromHEX(this.colorList[this.color - 1]);
            this.opacityBg.color = new cc.Color().fromHEX(this.colorList[this.color - 1]);
            this.opacityBg.active = true;
        } else if (type == PipeTypeConst.arrow) {
            this.mid.node.opacity = 255;
            this.mid.node.active = true;
            this.mid.spriteFrame = this.arrowFrame;
        }
    }

    reSetMid() {
        this.mid.node.active = false;
        this.opacityBg.active = false;
        this.reSetStuts();
    }

    reSetPipe() {
        this.reSetStuts();
        this.resetAngle();
        this.reSetColor();
        this.reSetMid();
    }
}
