
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp"
import { EmployeeTbl } from "../../../tblDataManager/EmployeeTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";
import ProbabilityTool from "../../../Utils/ProbabilityTool";

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Comps/Roles/Passer")
export default class Passer extends BaseComp{

    @property(sp.Skeleton)
    spine:sp.Skeleton = null;

    @property([cc.SpriteFrame])
    expressionImgs:cc.SpriteFrame[] = [];

    @property(cc.Prefab)
    expressionPrefab:cc.Prefab = null;

    @property(cc.Node)
    expressionNode:cc.Node = null;

    private speed:number;
    private passerId:number;
    private nodeMap:Map<number,cc.Node>;
    private tbl:EmployeeTbl;

    init(passerId:number,nodeMap:Map<number,cc.Node>){
        const tbls:EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
        const weights = tbls.map(tbl=>tbl.ApearWeight);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        const tbl = tbls[rdIndex];
        this.tbl = tbl;
        this.passerId = passerId;
        this.nodeMap = nodeMap;
        this.nodeMap.set(this.passerId,this.node);
        this.speed = ProbabilityTool.getRandomInt(GameDef.Passer.minSpeed,GameDef.Passer.maxSpeed);
        const direction = Math.random()>0.5?1:-1;
        this.node.setPosition(850*direction,0);
        if(direction===1){
            this.turnLeft();
        }else{
            this.turnRight();
        }
        Loader.loadEmployeeSpine(tbl.Img,(img:sp.SkeletonData)=>{
            this.spine.skeletonData = img;
            this.setWalk();
            const duration = 1700/this.speed;
            if(ProbabilityTool.isHappend(0.5)){
                this.scheduleOnce(()=>{
                    this.showExpression(cc.v2());
                },ProbabilityTool.getRandomInt(4,12))
            }
            cc.tween(this.node).by(duration,{x:-1700*direction}).call(()=>{
                this.node.destroy();
            }).start()
        })
    }

    showExpression(offset:cc.Vec2){
        const expression = cc.instantiate(this.expressionPrefab);
        this.expressionNode.addChild(expression);
        expression.setPosition(offset);
        const iconSp = expression.getChildByName("Qipao").getChildByName("icon").getComponent(cc.Sprite);
        iconSp.spriteFrame = ArrayTool.getRandomElement(this.expressionImgs);
        this.scheduleOnce(()=>{
            expression.destroy();
        },3)
    }

    setWalk(){
        this.spine.animation = "walk";
    }

    turnRight(){
        if(this.tbl.Img==="role_7"){
            this.spine.node.scaleX = -0.6;
            this.spine.node.scaleY = 0.6;
        }else{
            this.spine.node.scaleX = -0.5;
        }
    }

    turnLeft(){
        if(this.tbl.Img==="role_7"){
            this.spine.node.scaleX = 0.6;
            this.spine.node.scaleY = 0.6;
        }else{
            this.spine.node.scaleX = 0.5;
        }
    }

    releaseOnDestroy(){
        this.nodeMap.delete(this.passerId);
    }
}