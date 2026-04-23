import Time "mo:core/Time";
import MentorTypes "../types/mentors";
import Common "../types/common";
import MentorsLib "../lib/mentors";

mixin (mentors : MentorsLib.MentorMap) {

  func mentorsMakeId(prefix : Text, ts : Int) : Common.ItemId {
    prefix # "-" # ts.toText();
  };

  public shared ({ caller }) func addMentor(
    subject : Text,
    rate : Float,
    availability : Text,
    bio : Text,
  ) : async MentorTypes.Mentor {
    let ts = Time.now();
    let id = mentorsMakeId("mentor", ts) # "-" # caller.toText();
    MentorsLib.addMentor(mentors, id, caller, subject, rate, availability, bio, ts);
  };

  public query func getMentor(id : Common.ItemId) : async ?MentorTypes.Mentor {
    MentorsLib.getMentor(mentors, id);
  };

  public query func getAllMentors() : async [MentorTypes.Mentor] {
    MentorsLib.getAllMentors(mentors);
  };

  public query func getMentorByUser(userId : Common.UserId) : async ?MentorTypes.Mentor {
    MentorsLib.getMentorByUser(mentors, userId);
  };
};
