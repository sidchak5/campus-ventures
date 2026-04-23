import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Types "../types/coins";
import UserTypes "../types/users";
import Common "../types/common";

module {
  public type CoinTxMap = Map.Map<Common.ItemId, Types.CoinTx>;
  public type UserMap = Map.Map<Common.UserId, UserTypes.User>;

  public func addCoinTx(
    coinTxs : CoinTxMap,
    users : UserMap,
    tx : Types.CoinTx,
  ) : Types.CoinTx {
    coinTxs.add(tx.id, tx);
    // Update user coin balance
    switch (users.get(tx.userId)) {
      case null {};
      case (?user) {
        let newBalance : Nat = if (tx.amount >= 0) {
          user.coinBalance + Int.abs(tx.amount);
        } else {
          let abs = Int.abs(tx.amount);
          if (abs > user.coinBalance) 0 else user.coinBalance - abs;
        };
        users.add(tx.userId, { user with coinBalance = newBalance });
      };
    };
    tx;
  };

  public func getUserCoinBalance(users : UserMap, userId : Common.UserId) : Nat {
    switch (users.get(userId)) {
      case null 0;
      case (?user) user.coinBalance;
    };
  };

  public func getUserCoinTxs(coinTxs : CoinTxMap, userId : Common.UserId) : [Types.CoinTx] {
    let filtered = List.empty<Types.CoinTx>();
    for ((_, tx) in coinTxs.entries()) {
      if (Principal.equal(tx.userId, userId)) {
        filtered.add(tx);
      };
    };
    let arr = filtered.toArray();
    // sort descending by timestamp
    arr.sort(func(a, b) = Int.compare(b.timestamp, a.timestamp));
  };

  public func getLeaderboard(users : UserMap) : [Types.LeaderboardEntry] {
    let all = users.values().toArray();
    let sorted = all.sort(func(a, b) = Nat.compare(b.coinBalance, a.coinBalance));
    sorted.mapEntries<UserTypes.User, Types.LeaderboardEntry>(
      func(user, i) {
        {
          userId = user.id;
          name = user.name;
          coinBalance = user.coinBalance;
          rank = i + 1;
        };
      }
    );
  };
};
