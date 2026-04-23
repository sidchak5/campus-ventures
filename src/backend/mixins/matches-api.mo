import Time "mo:core/Time";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import MatchTypes "../types/matches";
import UserTypes "../types/users";
import CoinTypes "../types/coins";
import NotifTypes "../types/notifications";
import Common "../types/common";
import MatchesLib "../lib/matches";
import UsersLib "../lib/users";
import CoinsLib "../lib/coins";
import NotifsLib "../lib/notifications";

mixin (
  matches : MatchesLib.MatchMap,
  messages : MatchesLib.MessageMap,
  users : UsersLib.UserMap,
  coinTxs : CoinsLib.CoinTxMap,
  notifications : NotifsLib.NotificationMap,
  firstMessageSent : Map.Map<Common.ItemId, Bool>,
) {

  func matchesMakeId(prefix : Text, ts : Int) : Common.ItemId {
    prefix # "-" # ts.toText();
  };

  func matchesAwardCoins(userId : Common.UserId, action : CoinTypes.CoinAction, amount : Int, refId : Text) {
    let ts = Time.now();
    let txId = matchesMakeId("coin", ts) # "-" # userId.toText();
    let tx : CoinTypes.CoinTx = { id = txId; userId; action; amount; timestamp = ts; refId };
    ignore CoinsLib.addCoinTx(coinTxs, users, tx);
  };

  func matchesNotify(userId : Common.UserId, notifType : NotifTypes.NotificationType, message : Text, refId : Text) {
    let ts = Time.now();
    let nId = matchesMakeId("notif", ts) # "-" # userId.toText();
    let notif : NotifTypes.Notification = { id = nId; userId; notifType; message; read = false; timestamp = ts; refId };
    ignore NotifsLib.addNotification(notifications, notif);
  };

  public shared ({ caller }) func createMatch(targetUserId : Common.UserId) : async ?MatchTypes.Match {
    if (Principal.equal(caller, targetUserId)) return null;
    if (MatchesLib.matchExists(matches, caller, targetUserId)) return null;
    let ts = Time.now();
    let id = matchesMakeId("match", ts) # "-" # caller.toText();
    ?MatchesLib.createMatch(matches, id, caller, targetUserId, ts);
  };

  public query func getMatch(id : Common.ItemId) : async ?MatchTypes.Match {
    MatchesLib.getMatch(matches, id);
  };

  public shared ({ caller }) func respondToMatch(
    id : Common.ItemId,
    accept : Bool,
  ) : async ?MatchTypes.Match {
    switch (MatchesLib.getMatch(matches, id)) {
      case null null;
      case (?existing) {
        if (not Principal.equal(existing.userId2, caller)) return null;
        let status : MatchTypes.MatchStatus = if (accept) #accepted else #declined;
        let ts = Time.now();
        let result = MatchesLib.respondToMatch(matches, id, status, if (accept) ?ts else null);
        if (accept) {
          matchesAwardCoins(existing.userId1, #match, 3, id);
          matchesAwardCoins(existing.userId2, #match, 3, id);
          matchesNotify(existing.userId1, #match, "Your Ping-Me request was accepted!", id);
          matchesNotify(existing.userId2, #match, "You have a new Ping-Me match!", id);
        };
        result;
      };
    };
  };

  public query ({ caller }) func getUserMatches() : async [MatchTypes.Match] {
    MatchesLib.getUserMatches(matches, caller);
  };

  public query ({ caller }) func getPingMeProfiles() : async [UserTypes.User] {
    let all = UsersLib.getAllUsers(users);
    all.filter(func(u : UserTypes.User) : Bool = not Principal.equal(u.id, caller));
  };

  public shared ({ caller }) func sendMessage(
    matchId : Common.ItemId,
    text : Text,
  ) : async ?MatchTypes.Message {
    switch (MatchesLib.getMatch(matches, matchId)) {
      case null null;
      case (?m) {
        let inMatch = Principal.equal(m.userId1, caller) or Principal.equal(m.userId2, caller);
        if (not inMatch) return null;
        let accepted = switch (m.status) { case (#accepted) true; case _ false };
        if (not accepted) return null;
        let ts = Time.now();
        let id = matchesMakeId("msg", ts) # "-" # caller.toText();
        let msg = MatchesLib.sendMessage(messages, id, matchId, caller, text, ts);
        // Award +1 coin on first message per match
        let already = switch (firstMessageSent.get(matchId)) { case (?v) v; case null false };
        if (not already) {
          firstMessageSent.add(matchId, true);
          matchesAwardCoins(caller, #message, 1, matchId);
        };
        ?msg;
      };
    };
  };

  public query ({ caller }) func getMatchMessages(matchId : Common.ItemId) : async [MatchTypes.Message] {
    switch (MatchesLib.getMatch(matches, matchId)) {
      case null [];
      case (?m) {
        let inMatch = Principal.equal(m.userId1, caller) or Principal.equal(m.userId2, caller);
        if (not inMatch) return [];
        MatchesLib.getMatchMessages(messages, matchId);
      };
    };
  };
};
