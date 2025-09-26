import SignInListItem from "../../Scripts/Components/UI/SignIn/SignInListItem";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/SignInWindow")
export default class SignInWindow extends BaseWindow {

    @property(cc.Prefab)
    signInListItemPrefab:cc.Prefab = null;

    @property(cc.Node)
    mainContent:cc.Node = null;

    @property(SignInListItem)
    lastDay:SignInListItem = null;

    @property(cc.Button)
    signInButton:cc.Button = null;

    private listItems:SignInListItem[] = [];

    onShown(args?: any[]) {
        for(let i=0;i<=5;i++){
            const node = cc.instantiate(this.signInListItemPrefab);
            this.mainContent.addChild(node);
            const comp = node.getComponent(SignInListItem);
            this.listItems.push(comp);
        }
        this.refSignIn();
    }

    onHide() {

    }

    refSignIn(){
        const canSignIn = PlayerManager.s_instance.checkSignIn();
        this.listItems.forEach((comp,i)=>{
            comp.init(i);
            comp.node.getChildByName("mask").active = false;
            comp.node.getChildByName("edgelight").active = false;
            this.lastDay.getComponent(cc.Animation).enabled = false;
        })
        this.lastDay.init(6);
        this.signInButton.interactable = canSignIn;
        this.lastDay.node.getChildByName("mask").active = false;
        this.lastDay.node.getChildByName("edgelight").active = false;
        if(canSignIn){
            const day = PlayerManager.s_instance.getSignInDay();
            if(day===6){
                this.lastDay.node.getChildByName("mask").active = true;
                this.lastDay.node.getChildByName("edgelight").active = true;
                this.lastDay.getComponent(cc.Animation).enabled = true;
            }else{
                this.listItems[day].node.getChildByName("mask").active = true;
                this.listItems[day].node.getChildByName("edgelight").active = true;
                this.listItems[day].getComponent(cc.Animation).enabled = true;
            }
        }
    }

    onSignInClick(){
        PlayerManager.s_instance.SignIn();
        this.refSignIn();
    }

}