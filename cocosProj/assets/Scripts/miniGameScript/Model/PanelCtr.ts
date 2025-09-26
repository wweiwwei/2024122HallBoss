class PanelCtr {
    static prefabList = {};
    //开启弹窗效果
    static open_eff(panel: cc.Node, cb?) {
        if (panel.active) {
            return;
        }

        panel.active = true;
        let node = panel.getChildByName('mainNode');
        if (node.getNumberOfRunningActions() > 0) {
            return;
        }
        node.scale = 0;
        if (cb) {
            cb();
        }
        // let seq = cc.scaleTo(0.2, 1).easing(cc.easeBackOut());
        // node.runAction(seq);
        cc.tween(node)
            .set({ scale: 0, opacity: 255 })
            .delay(0.01)
            .to(0.2, { scale: 1 }, { easing: "backOut" })
            .start()
    }

    //关闭弹窗效果
    static close_eff(panel: cc.Node, cb?) {
        let node = panel.getChildByName('mainNode');
        if (node.getNumberOfRunningActions() > 0) {
            return;
        }
        let seq = cc.sequence(
            cc.scaleTo(0.2, 0).easing(cc.easeBackIn()),
            cc.callFunc(function () {
                panel.active = false;
                if (cb) {
                    cb();
                }
            })
        )
        node.runAction(seq);
    }

    static open_left(panel: cc.Node, cb?) {
        if (panel.active) {
            return;
        }
        panel.active = true;
        let node = panel.getChildByName('mainNode');
        node.x = cc.winSize.width;
        if (cb) {
            cb();
        }
        cc.tween(node)
            .to(0.2, { x: 0 })
            .start();
    }

    static close_left(panel: cc.Node, cb?) {
        let node = panel.getChildByName('mainNode');
        cc.tween(node)
            .to(0.2, { x: cc.winSize.width })
            .call(() => {
                panel.active = false;
                if (cb) {
                    cb();
                }
            })
            .start();
    }

    //加载prefab
    static loadPrefab(name: string, cb?, target?) {
        if (PanelCtr.prefabList[name] && !(PanelCtr.prefabList[name] instanceof cc.Node)) {
            return;
        }
        if (PanelCtr.prefabList[name]) {
            let prefabs: cc.Node = PanelCtr.prefabList[name];
            if (cb) {
                cb.call(target, prefabs);
            }
        }
        else {
            PanelCtr.prefabList[name] = 1;
            cc.loader.loadRes(`prefab/${name}`, cc.Prefab, function (err, prefab) {
                if (!err) {
                    PanelCtr.prefabList[name] = cc.instantiate(prefab);
                    let prefabs: cc.Node = PanelCtr.prefabList[name];
                    if (cb) {
                        cb.call(target, prefabs);
                    }
                }
                else {
                    PanelCtr.prefabList[name] = null;
                }
            });

        }
    }

    static open_fullWindow(panel: cc.Node, cb?) {
        if (panel.active) {
            return;
        }
        panel.active = true;
        if (panel.getNumberOfRunningActions() > 0) {
            return;
        }
        cc.tween(panel)
            .set({ scale: 1, opacity: 0 })
            .to(0.2,{ opacity: 255 })
            .call(() => {
                if (cb) {
                    cb();
                }
            })
            .start()
    }

    static close_fullWindow(panel: cc.Node, cb?) {
        let node = panel
        if (node.getNumberOfRunningActions() > 0) {
            return;
        }
        cc.tween(panel)
            .set({ scale: 1, opacity: 255 })
            .to(0.2,{ opacity: 0 })
            .call(() => {
                panel.active = false
                if (cb) {
                    cb();
                }
            })
            .start()

    }
}

(window)['PanelCtr'] = PanelCtr;