import Time "mo:core/Time";
import Principal "mo:core/Principal";
import CoinTypes "../types/coins";
import Common "../types/common";
import CoinsLib "../lib/coins";
import UsersLib "../lib/users";

mixin (coinTxs : CoinsLib.CoinTxMap, users : UsersLib.UserMap) {
  var _coinCounter : Nat = 0;

  public shared ({ caller }) func addCoinTx(
    action : CoinTypes.CoinAction,
    amount : Int,
    refId : Text,
  ) : async CoinTypes.CoinTx {
    _coinCounter += 1;
    let txId = "tx-" # caller.toText() # "-" # debug_show(_coinCounter);
    let tx : CoinTypes.CoinTx = {
      id = txId;
      userId = caller;
      action;
      amount;
      timestamp = Time.now();
      refId;
    };
    CoinsLib.addCoinTx(coinTxs, users, tx);
  };

  public query func getUserCoinBalance(userId : Common.UserId) : async Nat {
    CoinsLib.getUserCoinBalance(users, userId);
  };

  public query func getUserCoinTxs(userId : Common.UserId) : async [CoinTypes.CoinTx] {
    CoinsLib.getUserCoinTxs(coinTxs, userId);
  };

  public query func getLeaderboard() : async [CoinTypes.LeaderboardEntry] {
    CoinsLib.getLeaderboard(users);
  };
};
