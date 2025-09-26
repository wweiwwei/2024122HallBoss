import md5 from './md5';
! function () {
  //var baseUrl = "http://local.sdk.com",
  var baseUrl = "https://plat.gameyisi.com",
    storageUser = 'user_info',
    sv = '1.0.1',
    storageDevice = 'device_id',
    appKey = '',
    rewardedVideoAd = {},
    adUnitId = '',
    systemInfo = null;


  module.exports = {
    sdkInit: function (initData, InitFunc) {
      if (cc.sys.platform === cc.sys.WECHAT_GAME) {
        systemInfo = wx.getSystemInfoSync();
        wx.showShareMenu()
      }
      // if(initData.adUnitId){
      //   adUnitId = initData.adUnitId
      // }

      console.log('use sdk init!!!!!!!!!!!!!!');
      //如果是ios分开统计
      if (systemInfo.platform == 'mac' || systemInfo.platform == 'ios') {
        initData.vest_id = initData.ios_vest_id
        initData.game_id = initData.ios_game_id
        initData.app_key = initData.ios_app_key
      }
      var deviceData = {
        game_id: initData.game_id,
        sv: sv,
        gv: initData.gv,
        vest_id: initData.vest_id,
      }
      appKey = initData.app_key;
      apiRequest('/api/mobile/v1/game/config', deviceData).then(function (res) {
        let data = res.data.data;
        if (data.wx_ad_unit_id) {
          adUnitId = data.wx_ad_unit_id
          console.log("有广告" + adUnitId)
          rewardedVideoAd = wx.createRewardedVideoAd({ adUnitId: adUnitId })
          rewardedVideoAd.onLoad(() => {
            console.log('激励视频 广告加载成功')
          })
          rewardedVideoAd.onClose(res => {
            // 用户点击了【关闭广告】按钮
            // 小于 2.1.0 的基础库版本，res 是一个 undefined
            if (res && res.isEnded || res === undefined) {
              successRewardedVideoAd()
            }
            else {
              // 播放中途退出，不下发游戏奖励
            }
          })
          rewardedVideoAd.onError(err => {
            console.log(err)
          })
        }

      });
      apiRequest('/api/mobile/v1/log/device-log', deviceData);
      login().then(function (r) {
        var postData = {}
        return console.log('wxCode: ', r), console.log('initData: ', initData),
          1 > initData.game_id ? void console.log("game_id is must contain!") : void (
            postData = {
              code: r,
              game_id: initData.game_id,
              vest_id: initData.vest_id,
              state: "wechat_mini",
              oauth: "wechat_mini",
              sv: sv,
              gv: initData.gv,
            },
            initData.code = r,
            apiRequest('/api/mobile/v1/user/oauth-login', postData).then(function (res) {
              console.log('wechatLogin_Request_res: ', res)
              if (res && 0 === res.data.code) {
                var setUerJson = Object.assign({}, initData, res.data.data);
                wx.setStorageSync(storageUser, setUerJson);
                InitFunc && InitFunc(true)
              }
            })
          );
      }, function () {
        console.log('to record db log')
      })
    },
    sdkLogin: function (loginCallback) {
      console.log('use sdk login!!!!!!!!!!!!!!');
      var storageInfo = wx.getStorageSync(storageUser);
      return storageInfo ? void (loginCallback && loginCallback({
        oauth_token: storageInfo.oauth_token
      })) : (console.log('user_info empty'), 'login_err')
    },
    sdkLoginRoleLog: function (params) {
      console.log('use sdk login-role-log!!!!!!!!!!!!!!');
      var storageInfo = wx.getStorageSync(storageUser);
      var logObj = Object.assign({}, params, {
        access_token: storageInfo.access_token,
        game_id: storageInfo.game_id,
        vest_id: storageInfo.vest_id,
        sv: sv,
        gv: storageInfo.gv,
      })
      apiRequest('/api/mobile/v1/log/login-role-log', logObj).then(function (Res) {
        if (Res && 0 == Res.data.code) {
          if (Res.data.data.msg) {
            wx.showModal({
              content: Res.data.data.msg,
              showCancel: false,
              success(res) {
              }
            })
          }
        }
      });
    },
    sdkLevelLog: function (params) {
      console.log('use sdk level-log!!!!!!!!!!!!!!');
      var storageInfo = wx.getStorageSync(storageUser);
      var logObj = Object.assign({}, params, {
        access_token: storageInfo.access_token,
        game_id: storageInfo.game_id,
        vest_id: storageInfo.vest_id,
        sv: sv,
        gv: storageInfo.gv,
      })
      apiRequest('/api/mobile/v1/log/level-log', logObj);
    },
    showRewardedVideoAd: function (params) {//广告方法
      console.log('use sdk level-log!!!!!!!!!!!!!!');
      if (!adUnitId) {
        wx.showModal({
          'title': '当前没有广告'
        });
      }

      var storageInfo = wx.getStorageSync(storageUser);
      var logObj = Object.assign({}, params, {
        access_token: storageInfo.access_token,
        game_id: storageInfo.game_id,
        vest_id: storageInfo.vest_id,
        sv: sv,
        gv: storageInfo.gv,
      })

      apiRequest('/api/mobile/v1/ad-pay/get-order-id', logObj).then(function (Res) {
        let data = Res.data.data
        logObj.order_id = data.order_id
        logObj.appid = adUnitId
        apiRequest('/api/mobile/v1/ad-pay/create-order', logObj).then(function (Res) {
          let data = Res.data.data;
          console.log(Res)
          if (data.order_id) {
            console.log('测试广告id获取' + data.order_id)
            wx.setStorageSync('ad_order_id', data.order_id);
            rewardedVideoAd.show().catch(err => {
              rewardedVideoAd.load()
                .then(() => rewardedVideoAd.show())
            })
          }
        });
      });
    },
    msgSecCheck: function (content, success, fail) {
      var storageInfo = wx.getStorageSync(storageUser);
      var logObj = Object.assign({}, {
        access_token: storageInfo.access_token,
        game_id: storageInfo.game_id,
        vest_id: storageInfo.vest_id,
        sv: sv,
        gv: storageInfo.gv,
        content: content,
      })
      apiRequest('/api/wechat/msg-sec-check', logObj).then(function (Res) {
        if (Res.data.data.status == 1) {
          success && success();
        } else {
          fail && fail();
        }
      });
    },
    sdkOpenGS: function () {
      wx.openCustomerServiceConversation({
        sessionFrom: 'kfmsg',
        sendMessagePath: '',
        showMessageCard: !0
      })
    },
    sdkPay: function (payData) {
      console.log('use sdk pay!!!!!!!!!!!!!!');
      var storageInfo = wx.getStorageSync(storageUser);
      var orderObj = Object.assign({}, payData, {
        access_token: storageInfo.access_token,
        game_id: storageInfo.game_id,
        vest_id: storageInfo.vest_id,
        sv: sv,
        gv: storageInfo.gv,
        is_wechat_mini: 1
      });
      console.log('cpOrderData: ', orderObj);
      apiRequest('/api/mobile/v1/pay/create-order', orderObj).then(function (payRes) {
        console.log('pay-order-res: ', payRes)
        if (payRes && 0 === payRes.data.code) {
          var orderData = payRes.data.data;

          if (orderData.wechat_mini_type == 0) {
            // 米大师支付
            wx.requestMidasPayment({
              mode: 'game',
              offerId: orderData.offer_id,
              currencyType: 'CNY',
              platform: 'android',
              buyQuantity: orderObj.amount * 10,
              zoneId: 1,
              env: orderData.env,
              success: function success(MidRes) {
                console.log('success=========================', MidRes);
                let order_json = {
                  game_id: storageInfo.game_id,
                  vest_id: storageInfo.vest_id,
                  order_id: orderData.order_id,
                  access_token: storageInfo.access_token,
                  amount: orderObj.amount,
                  sv: sv,
                  gv: storageInfo.gv,
                }
                apiRequest('/api/mobile/v1/pay/notify/' + orderData.subject + '/MidasPay', order_json).then(function (orderRes) {
                  console.log('orderRes================================', orderRes.data);
                })
              },
              fail: function fail(failTRes) {
                console.log('fail=========================', failTRes)
              },
              complete: function complete(comRes) {
                console.log('complete==================', comRes)
              }
            });
          } else if (orderData.wechat_mini_type == 1) {
            //微信公众号支付
            wx.showModal({
              title: orderData.goods_name,
              content: orderData.amount + '元',
              showCancel: !1,
              confirmText: '点击充值',
              success: function success(U) {
                console.log('推送消息')
                console.log('xyx_' + orderObj.game_id + '_' + orderData.order_id)
                U.confirm && wx.openCustomerServiceConversation({
                  sendMessageTitle: '点击下方充值链接',
                  sessionFrom: 'xyx_' + orderObj.game_id + '_' + orderData.order_id,
                  sendMessagePath: 'xyx_' + orderObj.game_id + '_' + orderData.order_id,
                  showMessageCard: true,
                  sendMessageImg: 'http://material.gameyisi.com/image/pay/wechat_mini_tips.png',
                  fail: function fail() {
                    wx.showModal({
                      title: '温馨提示',
                      content: '因版本限制，需通过【客服会话】充值，请您谅解',
                      cancelText: '朕知道了',
                      confirmText: '前往充值',
                      confirmColor: '#576B95',
                      success: function success(W) {
                        if (W.confirm) {
                          console.log('xyx_' + orderObj.game_id + '_' + orderData.order_id)
                          wx.openCustomerServiceConversation({
                            sendMessageTitle: '点击下方充值链接',
                            sessionFrom: 'xyx_' + orderObj.game_id + '_' + orderData.order_id,
                            sendMessagePath: 'xyx_' + orderObj.game_id + '_' + orderData.order_id,
                            showMessageCard: true,
                            sendMessageImg: 'http://material.gameyisi.com/image/pay/wechat_mini_tips.png',
                          })
                        }


                      }
                    })
                  }
                })
              }
            });
          }
        }
      });
    }
  }

  function login() {
    return new Promise(function (func) {
      wx.login({
        success: function success(r) {
          func(r.code)
        },
        fail: function fail() {
          console.log('获取code失败，请重新获取')
        }
      })
    })
  }
  function successRewardedVideoAd() {
    var storageInfo = wx.getStorageSync(storageUser);
    var dataObj = Object.assign({}, {
      access_token: storageInfo.access_token,
      game_id: storageInfo.game_id,
      vest_id: storageInfo.vest_id,
      sv: sv,
      gv: storageInfo.gv,
    })
    dataObj.order_id = wx.getStorageSync('ad_order_id');
    console.log('测试广告id' + dataObj.order_id)
    apiRequest('/api/mobile/v1/ad-pay/sdk-notify', dataObj).then(function (Res) {
    });
  }

  function apiRequest(uri, params) {
    return uri ? new Promise(function (successFunc, failFunc) {
      params = Object.assign(wx.getLaunchOptionsSync().query, params);
      params.device_id = deviceId();
      params.time = Math.round(new Date() / 1000);
      params.os_type = systemInfo.platform;
      params.brand = systemInfo.brand;
      params.model = systemInfo.model;
      params.sign = getSign(params, appKey);

      wx.request({
        url: baseUrl + uri,
        method: 'POST',
        data: params,
        success: successFunc,
        fail: function fail(failRes) {
          wx.getNetworkType({
            success: function success(res) {
              'none' === res.networkType
            }
          }), failFunc(failRes)
        },
        complete: function complete() { }
      })
    }) : 'url is empty'
  }

  function getSign(paramData, app_key = null) {
    var formArr = [];
    for (var i in paramData) {
      if (i != 'sign') {
        var str = '' + i + '=' + paramData[i] + '';
        formArr.push(str);
      }
    }
    if (!app_key) {
      var storageInfo = wx.getStorageSync(storageUser);
      app_key = storageInfo.app_key
    }
    var signStr = formArr.sort().join('&') + "&" + app_key;
    let sign = md5(signStr);
    return sign;
  }

  function deviceId() {
    let ide = wx.getStorageSync(storageDevice)
    if (!ide) {
      ide = 'xcx_' + md5(String(Date.parse(new Date())) + String(Math.round(Math.random() * 10000)));
      wx.setStorageSync(storageDevice, ide)
    }

    return ide;
  }

  function GetUserInfo(params) {
    var sys = wx.getSystemInfoSync(),
      w = sys.screenWidth,
      h = sys.screenHeight;
    wx.getSetting({
      success: function success(res) {
        if (res.authSetting["scope.userInfo"]) {
          // 已授权
        } else {
          var userInfoButton = wx.createUserInfoButton({
            type: 'text',
            text: '',
            style: {
              left: 0,
              top: 0,
              width: w,
              height: h,
              backgroundColor: '#000000',
              color: '#ffffff',
              fontSize: 20,
              textAlign: 'center',
              lineHeight: h
            }
          });

          userInfoButton.onTap(function (data) {
            if (data.userInfo) {
              var userInfo = data.userInfo
              var paramData = {
                access_token: params.access_token,
                game_id: params.game_id,
                nick_name: userInfo.nickName,
                head_img: userInfo.avatarUrl,
                city: userInfo.city,
                province: userInfo.province,
                country: userInfo.country
              }

              apiRequest('/user/login/xcxGetUserInfo', paramData).then(function (response) {
                userInfoButton.destroy();
              })
            } else {
              userInfoButton.destroy();
            }
          });
        }
      }
    })
  }

}();