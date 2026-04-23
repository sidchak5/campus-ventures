import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Types "../types/mentors";
import Common "../types/common";

module {
  public type MentorMap = Map.Map<Common.ItemId, Types.Mentor>;

  public func addMentor(
    mentors : MentorMap,
    id : Common.ItemId,
    userId : Common.UserId,
    subject : Text,
    rate : Float,
    availability : Text,
    bio : Text,
    createdAt : Common.Timestamp,
  ) : Types.Mentor {
    let mentor : Types.Mentor = {
      id;
      userId;
      subject;
      rate;
      availability;
      bio;
      createdAt;
    };
    mentors.add(id, mentor);
    mentor;
  };

  public func getMentor(mentors : MentorMap, id : Common.ItemId) : ?Types.Mentor {
    mentors.get(id);
  };

  public func getAllMentors(mentors : MentorMap) : [Types.Mentor] {
    let result = List.empty<Types.Mentor>();
    for ((_, m) in mentors.entries()) {
      result.add(m);
    };
    result.toArray();
  };

  public func getMentorByUser(mentors : MentorMap, userId : Common.UserId) : ?Types.Mentor {
    for ((_, m) in mentors.entries()) {
      if (Principal.equal(m.userId, userId)) return ?m;
    };
    null;
  };
};
