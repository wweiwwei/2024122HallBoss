var snkXyxSDK = function() {
    var e = {};
    e.login = login;
    e.pay = pay;
    e.uploadInfo = uploadInfo;
    e.msgSecCheck = msgseccheck;
    var success = "success";
    var fail = "fail";
    var fanmang = "1000001";
    var c = "2000001";
    var d = "3000001";
    var isandroid = false;
    var isdevtools = false;
    var loginurl = "https://api.fxmyx.com/xyx/login";
    var timenow = Date.now();
    var logincode = "";
    var platform = "";
    var O = 0;
    var k = "";
    var M = "";
    var T = "";
    var channel = 0;
    var D = "";
    var R = "";
    var j = "";
    var L = ["cname", "fromid", "fromopenid", "fromappid"];
    var U;
    var B = [];
    var F = "";
    var wxbasicinfo = { appId: "", openId: "", accesstoken: "", accesstoken_time: 0, accesstoken_remain_time: 0, reqTime: 0, playuid: 0, playgameid: 0, cutPay: false };
    var windowWid = 0;
    var windowhei = 0;
    var gamescene = "";
    var launchoptionsquery = "";
    var V = 0;
    var wxenv = 0;
    var offerid = 0;
    var maxnum = 0;
    var uid_navigateTo;
    var openid_navigateTo;
    var getPopOut = "https://api.fxmyx.com/xyx/getPopOut";
    //头条投放相关参数定义
    // var clue_token;
    // var ad_id;
    // var creative_id;
    // var request_id;
    // var advertiser_id;

    function loginfo(e, t) { console.log("[飞行猫SDK]", e, t ? t : "") }

    function gettime() { return Date.now() - timenow }

    function $(e) {
        //   egret.MainContext.instance.stage.TouchEvent = e;
        //    egret.MainContext.instance.stage.touchChildren = e
    }
    var ee = this && this.__reflect || function(e, t, i) { e.__class__ = t, i ? i.push(t) : i = [t], e.__types__ = e.__types__ ? i.concat(e.__types__) : i };
    var te = this && this.__extends || function(e, t) {
        function i() { this.constructor = e }
        for (var n in t) t.hasOwnProperty(n) && (e[n] = t[n]);
        i.prototype = t.prototype, e.prototype = new i
    };

    function shuchu(e, t, i) {
        if (e) {
            var n = t == success;
            var r = { msg: n ? success : fail };
            if (!n && t) { r.errCode = t }
            if (i) { r.data = i }
            e(r)
        }
    }

    function shuchuandhideLoading(e, t) {
        shuchu(e, t);
        hideLoading()
    }

    function showLoading(e) {
        wx.showLoading({ title: e ? e : "加载中" });
        $(!e)
    }

    function hideLoading() {
        wx.hideLoading();
        $(true)
    }

    function showToast(e, t) { wx.showToast({ title: e, icon: t ? t : "success", duration: 2e3 }) }


    function getlocalinfo(func) {
        var sysinfo = wx.getSystemInfoSync();
        platform = sysinfo.platform;
        isandroid = sysinfo.platform == "android";
        isdevtools = sysinfo.platform == "devtools";
        wxbasicinfo.appId = __wxConfig.accountInfo.appId;;
        windowWid = sysinfo.windowWidth;
        windowhei = sysinfo.windowHeight;
        var i = LaunchOptions();
        var n = Ce(i);
        if (n) {
            if (n.p1 && n.p1 == "ios" && !isandroid) { loginfo("IOS禁止访问:" + i) }
            channel = n.cname ? n.cname : 3;
            D = n.fromid ? n.fromid : "";
            R = n.fromopenid ? n.fromopenid : "";
            if (T == "") { T = n.fromappid ? n.fromappid : "" }
            if (n.o && !window["fromopenid"]) { window["fromopenid"] = n.o }
            for (var r in n) {
                if (L.indexOf(r) == -1) {
                    if (!U) { U = {} }
                    U[r] = n[r]
                }
            }
        }
        if (!channel) { channel = 3 }
        wx.setKeepScreenOn({ keepScreenOn: true });
        shuchu(func, success);
        loginfo("[init]成功")
    }

    //新增弹框数据显示
    function showModal(e) {
        loginfo("34356678899：", e)
        var getPopOutData = {};
        getPopOutData.uid = e.playuid;
        getPopOutData.appid = e.appId;
        getPop(getPopOut, getPopOutData, function(ee) {
            if(ee.msg == 'success'){
                wx.showModal({
                    title: ee.data.title,
                    showCancel:ee.data.is_showCancel==0?false:true,
                    confirmText:ee.data.confirmText,
                    content: ee.data.content,
                    success(res) {
                        if (res.confirm) {
                            wx.previewMedia({
                                sources:[
                                    {
                                        url:ee.data.img_url,
                                    }
                                ]
                            })
                            console.log('用户点击确定')
                        }
                    }
                })
            }
        })
    }

    function login(n) {
        showLoading("拼命载入中~");
        getlocalinfo(function() {
            wx.login({
                success: function(e) {
                    logincode = e.code;
                    var logindata = {};
                    logindata.appid = wxbasicinfo.appId;
                    logindata.loginCode = logincode;
                    logindata.tune = channel;
                    let m_deviceType = 0
                    switch (platform) {
                        case "android":
                            m_deviceType = 1
                            break
                        case "ios":
                            m_deviceType = 2
                            break
                    }
                    logindata.deviceType = m_deviceType;
                    logindata.wxQuery = launchoptionsquery;
                    loginfo("跳转携带参数：", launchoptionsquery);
                    loginfo("登陆发送参数：", logindata);
                    postqq(loginurl, logindata, function(e) {
                        console.log(8888888, e)
                        if (e.msg == success) {
                            var playerdata = e.data;
                            wxbasicinfo.openId = playerdata.login.openid;
                            k = playerdata.userInfo.tune || "";
                            M = playerdata.userInfo.sessionKey;
                            wxbasicinfo.playuid = playerdata.userInfo.uid
                            wxbasicinfo.playgameid = playerdata.login.gameid
                            wxbasicinfo.accesstoken = playerdata.login.token
                            wxbasicinfo.sign = playerdata.login.sign
                            wxbasicinfo.time = playerdata.login.time
                            wxbasicinfo.sessionKey = playerdata.login.sessionKey
                            wxbasicinfo.cutPay = playerdata.cutPay
                            wxenv = playerdata.login.env;
                            offerid = playerdata.login.offerid;
                            openid_navigateTo = playerdata.login.openid_navigateTo;
                            uid_navigateTo = playerdata.login.uid_navigateTo;
                            var i = { OpenId: wxbasicinfo.openId, Channel: channel, ChannelFromid: D, uid: wxbasicinfo.playuid,sign:  wxbasicinfo.sign,time:wxbasicinfo.time, token:wxbasicinfo.accesstoken,uid_navigateTo:uid_navigateTo ,openid_navigateTo:openid_navigateTo};
                            if (U) { i.ChannelExt = U }
                            shuchu(n, success, i);
                            sharegame();
                            if (wx.aldSendOpenid) { wx.aldSendOpenid(wxbasicinfo.openId) }
                            //**// **//
                            //getUserinfo()
                            //**// **//

                        } else { shuchu(n, e.msg) }
                        hideLoading();
                        loginfo("登陆返回参数：", e)

                        //小游戏弹框
                        showModal(wxbasicinfo);


                    })
                },
                fail: function(e) {
                    hideLoading();
                    shuchu(n, c)
                }
            })
        })
    }

    function decryptData() {

    }

    function getUserinfo() {
        let unionId = 0
        wx.getSetting({
            success(res) {
                if (res.authSetting['scope.userInfo']) {
                    // 已经授权，可以直接调用 getUserInfo 获取头像昵称
                    wx.getUserInfo({
                        withCredentials: true,
                        lang: "zh_CN",
                        success: function(e) {
                            /*decryptData(e.userInfo)
                            unionId = e.unionId*/
                            // showLoading("准备支付中");
                            console.log("s", e)
                        },
                        fail: function(e) {
                            console.log("f", e)
                        }
                    })
                } else {
                    let sysInfo = wx.getSystemInfoSync();
                    let button = wx.createUserInfoButton({
                        type: 'text',
                        text: '请先点击微信授权~~',
                        style: {
                            left: sysInfo.windowWidth / 2 - 70,
                            top: sysInfo.windowHeight / 2 - 50,
                            width: 180,
                            height: 40,
                            lineHeight: 40,
                            backgroundColor: "#c7a976",
                            color: "#5c5941",
                            borderColor: "#5c5941",
                            textAlign: "center",
                            fontSize: 16,
                            borderWidth: 4,
                            borderRadius: 4,
                        }
                    });
                    button.onTap(function(res)
                    {
                        if (res.userInfo)
                        {
                            button.destroy();
                            console.log('resssssss' , res);
                            wx.showModal({
                                title: "温馨提示",
                                content: "授权成功，请再次选择充值档位~",
                                showCancel: false,
                            });
                            // 授权成功进入下一步，发送数据到服务端
                            checkye("https://api.fxmyx.com/xyx/getWxUserInfo?openid=" + wxbasicinfo.openId +  "&appid=" + wxbasicinfo.appId + "&uid=" + wxbasicinfo.playuid  + "&sessionKey=" + wxbasicinfo.sessionKey
                                + "&encryptedData=" + res.encryptedData + "&iv=" + res.iv + "&rawData=" + res.rawData + "&signature=" + res.signature, "", function(e) {

                            })
                        }
                        else
                        {
                            wx.showModal({
                                title: "温馨提示",
                                content: "本游戏，需要您的授权才可进行充值等操作~",
                                showCancel: false,
                            });
                        }
                    });
                    button.show();
                }
            }
        })
    }

    function pay(r, a) {
        console.log(5656565)
        if (V > 0 && gettime() - V < 5e3) {
            showToast("支付频繁请稍后", "none");
            return
        }
        // showLoading("准备支付中~");
        // showToast("准备支付中~", "none");

        //判断用户是否保留授权
        // wx.getUserInfo({
        //     withCredentials: true,
        //     lang: "zh_CN",
        //     fail: function(e) {
        //         getUserinfo();
        //     }
        // })

        r.cash *= 100
        console.log(r)

        let is_cut = 0
        if (wxbasicinfo.cutPay)
            is_cut = 1
        let goods_id = ""
        let ext = ""
        if (r.goods_id != undefined)
            goods_id = r.goods_id
        if (r.ext != undefined)
            ext = r.ext
        /* 支付 */
        checkye("https://api.fxmyx.com/xyx/pay?openid=" + wxbasicinfo.openId + "&money=" + r.cash + "&appid=" + wxbasicinfo.appId + "&zone_id=" + r.serverId + "&pay_item=" + r.goodsname + "&app_remark=" + r.remark
            + "&uid=" + wxbasicinfo.playuid + "&cpOrderId=" + r.cpOrderId + "&role_name=" + r.playerName + "&is_cut=" + is_cut + "&goods_id=" + goods_id + "&ext=" + ext + "&sessionKey=" + wxbasicinfo.sessionKey
            , "", function(e) {
                console.log(56, e)

                if (e.data.code == 201) {
                    if (wxbasicinfo.cutPay) {
                        if(e.data.data.cut_pay_type == 1){//ios 切换支付为客服形式
                            wx.showModal({
                                confirmText:'去充值',
                                content: '即将进入客服会话。在客服会话中点击右下角图片即可开始充值',
                                success(res) {
                                    if(res.confirm){
                                        wx.openCustomerServiceConversation({
                                            sessionFrom: e.data.data.orderid,
                                            showMessageCard: true,
                                            sendMessageTitle:"我要充值"+ r.cash / 100 + '元',
                                            sendMessagePath:"?FKWMESSAGEPARAM="+e.data.data.orderid,
                                            sendMessageImg: e.data.data.img_url != '' ? e.data.data.img_url : 'https://admin.fxmyx.com/xyx/pay_message.jpg',
                                            success(res){
                                                console.log('success resssssssssssssssss' , res);
                                            },
                                            fail(res){
                                                console.log('fail ressssss', res);
                                            }
                                        })
                                        console.log('用户点击确定')
                                    }
                                },
                                fail(){
                                }
                            })
                        }else{
                            wx.navigateToMiniProgram({
                                appId: e.data.data.appid,
                                path: "/pages/pay/pay?scene=" + e.data.data.orderid,
                            })
                        }
                    }
                }
                if (e.data.code == 301) {
                    O = parseInt(r.cash) / 100
                    var goodlist = {
                        mode: "game",
                        env: wxenv,
                        offerId: offerid,
                        currencyType: "CNY",
                        platform: "android",
                        buyQuantity: r.cash,
                        zoneId: "1",
                        success: function(e) {
                            checkye("https://api.fxmyx.com/xyx/pay?openid=" + wxbasicinfo.openId + "&money=" + r.cash + "&appid=" + wxbasicinfo.appId + "&zone_id=" + r.serverId + "&pay_item=" + r.goodsname + "&app_remark=" + r.remark + "&uid=" + wxbasicinfo.playuid + "&cpOrderId=" + r.cpOrderId + "&role_name=" + r.playerName + "&is_cut=" + is_cut + "&goods_id=" + goods_id + "&ext=" + ext + "&sessionKey=" + wxbasicinfo.sessionKey, "", function(e) {
                                console.log(78, e)
                                shuchuandhideLoading(a, success);
                                showToast("支付成功")
                            })
                        },
                        fail: function(e) {
                            console.log(e)
                            shuchuandhideLoading(a, fanmang);
                            showToast("支付失败")
                        },
                    };
                    wx.requestMidasPayment(goodlist)
                }
                if(e.data.code == 302) {
                    getUserinfo();
                }
                if (e.data.code == 200) {
                    shuchuandhideLoading(a, success);
                    showToast("支付成功")
                }
                if (e.data.code == 300) {
                    shuchuandhideLoading(a, "fail");
                    showToast("支付失败")
                }
            })
    }
    function handleContact (e) {
        console.log(e.detail.path)
        console.log(e.detail.query)
    }
    function postqq(e, t, i, n) {
        _e(e, t, function(e) {
            if (e.msg == success) {
                var t = e.data.data;
                if (t.msg == success) { shuchu(i, success, t.data) } else { shuchu(i, t.msg) }
            } else { shuchu(i, e.msg) }
        }, n)
    }

    function checkye(e, t, i, n) {
        _e(e, t, function(e) {
            if (e.msg == success) {
                shuchu(i, success, e.data.data)
            } else { shuchu(i, e.msg) }
        }, n)
    }

    function checkmsg(e, t, i, n) {
        _e(e, t, function(e) {
            if (e.data.data.code == "200") {
                shuchu(i, success, e.data.data.code)
            } else { shuchu(i, e.data.data.msg) }
        }, n)
    }

    //获取小游戏弹框方法
    function getPop(e, t, i, n) {
        _e(e, t, function(e) {
            if (e.data.data.code == "200") {
                // shuchu(i, success, e.data.data.code)
                shuchu(i, success, e.data.data.data.data)
            } else { shuchu(i, e.data.data.msg) }
        }, n)
    }

    function _e(e, t, i, n, r) {
        var le = setInterval(function() {
            relink(e, t, i, n, r)
        }, 20000)
        var a = {
            url: e,
            method: "POST",
            header: { "content-type": n ? "application/json" : "application/x-www-form-urlencoded" },
            success: function(e) {
                clearInterval(le)
                if (e.statusCode == 200) {
                    if (e.data.msg == "获取成功" || e.data.errmsg == "ok") {
                        e.data.msg = "success"
                    }
                    shuchu(i, success, e)
                } else {
                    shuchu(i, "NET_ERROR:" + e.statusCode)
                }
            },
            fail: function() {
                clearInterval(le)
                shuchu(i, d)
            }
        };
        if (t) { a.data = t }
        if (r) { a.responseType = r }
        wx.request(a)
    }

    function relink(e, t, i, n, r) {
        maxnum++
        if (maxnum < 5) {
            _e(e, t, i, n, r)
        }
        if (maxnum == 5) {
            maxnum = 0
        }
        console.log(12321)
    }

    function uploadInfo(e, t) {
        if (e) {
            var n = {};
            n.uid = wxbasicinfo.playuid
            n.gameid = wxbasicinfo.playgameid
            n.role_name = e.playerName
            n.role_id = e.playerId
            n.server_id = e.serverId
            n.server_name = e.servername
            n.role_level = e.level
            n.role_vip = e.vip
            n.combat_num = e.fight
            n.online_time = e.online_time
            n.report_type = e.type
            postqq("https://api.fxmyx.com/xyx/roleReport", n, function(e) {})
        } else {
            shuchu(t, fail);
            loginfo("[uploadInfo]data为空")
        }
    }

    function LaunchOptions() {
        var e = wx.getLaunchOptionsSync();
        if (e) {
            gamescene = e.scene;
            launchoptionsquery = JSON.stringify(e.query)
        }
        if (e && e.referrerInfo && e.referrerInfo.appId) {
            T = e.referrerInfo.appId;
            if (e.referrerInfo.extraData) {
                var t = e.referrerInfo.extraData;
                if (t.cname && t.cname != "") {
                    var i = "?cname=" + t.cname;
                    i += t.p1 ? "&p1=" + t.p1 : "";
                    i += t.p2 ? "&p2=" + t.p2 : "";
                    i += t.p3 ? "&p3=" + t.p3 : "";
                    i += t.p4 ? "&p4=" + t.p4 : "";
                    i += t.p5 ? "&p5=" + t.p5 : "";
                    loginfo("导量参数:" + t.cname + "  " + i);
                    return i
                }
            }
        }
        if (e && e.query) {
            if (e.query.q) {
                var i = decodeURIComponent(e.query.q);
                loginfo("扫码参数:" + i);
                loginfo("参数:" + i.substr(i.indexOf("?")));
                return i.substr(i.indexOf("?"))
            }
            if (e.query.share) {
                var i = decodeURIComponent(e.query.share);
                loginfo("分享参数:" + i);
                return i
            }
            if (e.query.cname) {
                var i = "?cname=" + e.query.cname;
                i += e.query.p1 ? "&p1=" + e.query.p1 : "";
                i += e.query.p2 ? "&p2=" + e.query.p2 : "";
                i += e.query.p3 ? "&p3=" + e.query.p3 : "";
                i += e.query.p4 ? "&p4=" + e.query.p4 : "";
                i += e.query.p5 ? "&p5=" + e.query.p5 : "";
                loginfo("自定义二维码A参数:" + e.query.cname + "  " + i);
                return i
            }
            if (e.query.scene) {
                var i = decodeURIComponent(e.query.scene);
                loginfo("自定义二维码B参数:" + i);
                return i
            }
        }
        return ""
    }

    function Ce(e) {
        if (!e) return null;
        var t = e.lastIndexOf("?");
        if (t == -1) return null;
        var i = e.substr(t + 1).split("&");
        var n = i.length;
        var r = {};
        for (var t = 0; t < n; t++) {
            var a = i[t].indexOf("=");
            if (a != -1) { r[i[t].substr(0, a)] = decodeURIComponent(i[t].substr(a + 1)) }
        }
        return r
    }

    function sharegame() {
        wx.showShareMenu({ withShareTicket: true, success: function(e) { console.log(e) }, fail: function(e) { console.log(e) } });
        wx.onShareAppMessage(function() {
            var e = Math.floor(Math.random() * 10) % B.length;
            var t = { title: B[e][0], imageUrl: B[e][1], query: "share=" + encodeURIComponent("?cname=share&fromid=" + F + "&fromopenid=" + wxbasicinfo.openId + "&fromappid=" + wxbasicinfo.appId + j), success: function(e) { loginfo("默认分享成功") }, fail: function(e) { loginfo("默认分享失败") }, complete: function(e) { console.info("分享：", e) } };
            return t
        })
    }

    function msgseccheck(e, t) {
        msgcheck(wxbasicinfo, function() { ke(e, t) })
    }

    function ke(e, t) {
        var content = e.content;
        var isTrue = content.indexOf("#");
        if(isTrue == 0){
            e.content = encodeURIComponent(e.content);
        }
        checkmsg("https://api.fxmyx.com/xyx/checkKey?appid=" + wxbasicinfo.appId + "&openid=" + wxbasicinfo.openId + "&content=" + e.content, "", function(e) {
            if (e.msg == success) {
                shuchu(t, success);
                return
            }
            shuchu(t, fail)
        }, true)
    }

    function msgcheck(t, i, e) {
        if (gettime() - t.accesstoken_time < t.accesstoken_remain_time) { i() } else if (t.reqTime > 0 && gettime() - t.reqTime < 1e3) {} else {
            t.reqTime = gettime();
            t.accesstoken = wxbasicinfo.accesstoken;
            t.accesstoken_remain_time = 1;
            t.accesstoken_time = gettime()
            i()
        }
    }
    return e
};
window["snkXyxSDK"] = snkXyxSDK()