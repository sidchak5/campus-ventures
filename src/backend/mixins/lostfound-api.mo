import Time "mo:core/Time";
import Principal "mo:core/Principal";
import LFTypes "../types/lostfound";
import CoinTypes "../types/coins";
import NotifTypes "../types/notifications";
import Common "../types/common";
import LFLib "../lib/lostfound";
import UsersLib "../lib/users";
import CoinsLib "../lib/coins";
import NotifsLib "../lib/notifications";

mixin (
  lostFoundItems : LFLib.LostFoundMap,
  users : UsersLib.UserMap,
  coinTxs : CoinsLib.CoinTxMap,
  notifications : NotifsLib.NotificationMap,
) {

  func lfMakeId(prefix : Text, ts : Int) : Common.ItemId {
    prefix # "-" # ts.toText();
  };

  func lfAwardCoins(userId : Common.UserId, action : CoinTypes.CoinAction, amount : Int, refId : Text) {
    let ts = Time.now();
    let txId = lfMakeId("coin", ts) # "-" # userId.toText();
    let tx : CoinTypes.CoinTx = { id = txId; userId; action; amount; timestamp = ts; refId };
    ignore CoinsLib.addCoinTx(coinTxs, users, tx);
  };

  func lfNotify(userId : Common.UserId, notifType : NotifTypes.NotificationType, message : Text, refId : Text) {
    let ts = Time.now();
    let nId = lfMakeId("notif", ts) # "-" # userId.toText();
    let notif : NotifTypes.Notification = { id = nId; userId; notifType; message; read = false; timestamp = ts; refId };
    ignore NotifsLib.addNotification(notifications, notif);
  };

  public shared ({ caller }) func addLostFoundItem(
    title : Text,
    description : Text,
    location : Text,
    date : Text,
    itemType : LFTypes.LostFoundType,
  ) : async LFTypes.LostFoundItem {
    let ts = Time.now();
    let id = lfMakeId("lf", ts) # "-" # caller.toText();
    LFLib.addLostFoundItem(lostFoundItems, id, caller, title, description, location, date, itemType, ts);
  };

  public query func getLostFoundItem(id : Common.ItemId) : async ?LFTypes.LostFoundItem {
    LFLib.getLostFoundItem(lostFoundItems, id);
  };

  public query func getAllLostFoundItems() : async [LFTypes.LostFoundItem] {
    LFLib.getAllLostFoundItems(lostFoundItems);
  };

  public query func getLostFoundByType(itemType : LFTypes.LostFoundType) : async [LFTypes.LostFoundItem] {
    LFLib.getLostFoundByType(lostFoundItems, itemType);
  };

  public shared ({ caller }) func claimLostFoundItem(id : Common.ItemId) : async ?LFTypes.LostFoundItem {
    switch (LFLib.claimLostFoundItem(lostFoundItems, id, caller)) {
      case null null;
      case (?item) {
        // Award coins to both original poster and claimant
        lfAwardCoins(item.userId, #lostFound, 15, id);
        lfAwardCoins(caller, #lostFound, 15, id);
        lfNotify(item.userId, #coin, "Your lost/found item was claimed! +15 coins", id);
        lfNotify(caller, #coin, "You claimed a lost/found item! +15 coins", id);
        ?item;
      };
    };
  };
};
