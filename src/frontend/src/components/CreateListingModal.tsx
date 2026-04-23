import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddBook,
  useAddLostFoundItem,
  useAddMentor,
  useAddProduct,
} from "../hooks/useBackend";
import { BookCondition, LostFoundType, ProductCategory } from "../types";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";

export type ListingType = "general" | "food" | "book" | "mentor" | "lostfound";

interface CreateListingModalProps {
  open: boolean;
  onClose: () => void;
  type: ListingType;
}

export function CreateListingModal({
  open,
  onClose,
  type,
}: CreateListingModalProps) {
  const addProduct = useAddProduct();
  const addBook = useAddBook();
  const addMentor = useAddMentor();
  const addLostFoundItem = useAddLostFoundItem();

  // General / Food fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("good");

  // Book fields
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [bookCondition, setBookCondition] = useState<BookCondition>(
    BookCondition.good,
  );

  // Mentor fields
  const [subject, setSubject] = useState("");
  const [rate, setRate] = useState("");
  const [availability, setAvailability] = useState("");
  const [bio, setBio] = useState("");

  // Lost & Found fields
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [lfType, setLfType] = useState<LostFoundType>(LostFoundType.lost);

  const [submitting, setSubmitting] = useState(false);

  function resetAll() {
    setTitle("");
    setDescription("");
    setPrice("");
    setCondition("good");
    setAuthor("");
    setIsbn("");
    setBookCondition(BookCondition.good);
    setSubject("");
    setRate("");
    setAvailability("");
    setBio("");
    setLocation("");
    setDate(new Date().toISOString().slice(0, 10));
    setLfType(LostFoundType.lost);
  }

  function handleClose() {
    resetAll();
    onClose();
  }

  function handleSubmit() {
    setSubmitting(true);
    if (type === "general" || type === "food") {
      const cat =
        type === "food" ? ProductCategory.food : ProductCategory.general;
      addProduct.mutate(
        {
          title,
          description,
          price: Number.parseFloat(price) || 0,
          category: cat,
          imageUrl: "",
          condition,
        },
        {
          onSuccess: () => {
            toast.success("Listing posted successfully!");
            setSubmitting(false);
            handleClose();
          },
          onError: () => {
            toast.error("Failed to post listing.");
            setSubmitting(false);
          },
        },
      );
    } else if (type === "book") {
      addBook.mutate(
        {
          title,
          author,
          isbn,
          condition: bookCondition,
          price: Number.parseFloat(price) || 0,
        },
        {
          onSuccess: () => {
            toast.success("Book added to library!");
            setSubmitting(false);
            handleClose();
          },
          onError: () => {
            toast.error("Failed to add book.");
            setSubmitting(false);
          },
        },
      );
    } else if (type === "mentor") {
      addMentor.mutate(
        {
          subject,
          rate: Number.parseFloat(rate) || 0,
          availability,
          bio,
        },
        {
          onSuccess: () => {
            toast.success("Mentor profile created!");
            setSubmitting(false);
            handleClose();
          },
          onError: () => {
            toast.error("Failed to create mentor profile.");
            setSubmitting(false);
          },
        },
      );
    } else if (type === "lostfound") {
      addLostFoundItem.mutate(
        { title, description, location, date, itemType: lfType },
        {
          onSuccess: () => {
            toast.success("Item reported!");
            setSubmitting(false);
            handleClose();
          },
          onError: () => {
            toast.error("Failed to report item.");
            setSubmitting(false);
          },
        },
      );
    }
  }

  const TITLES: Record<ListingType, string> = {
    general: "Post an Item",
    food: "Add Food Item",
    book: "Add Book",
    mentor: "Become a Mentor",
    lostfound: "Report Lost / Found Item",
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-sm rounded-2xl"
        data-ocid="create_listing.dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {TITLES[type]}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 -mr-2"
              onClick={handleClose}
              data-ocid="create_listing.close_button"
            >
              <X size={16} />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 pt-1">
          {/* General / Food form */}
          {(type === "general" || type === "food") && (
            <>
              <Field label="Title">
                <Input
                  placeholder="e.g. Python Textbook 3rd Ed."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-ocid="create_listing.title_input"
                />
              </Field>
              <Field label="Description">
                <Textarea
                  placeholder="Brief description…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="resize-none"
                  data-ocid="create_listing.description_input"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Price ($)">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    data-ocid="create_listing.price_input"
                  />
                </Field>
                {type === "general" && (
                  <Field label="Condition">
                    <Select value={condition} onValueChange={setCondition}>
                      <SelectTrigger data-ocid="create_listing.condition_select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </div>
            </>
          )}

          {/* Book form */}
          {type === "book" && (
            <>
              <Field label="Title">
                <Input
                  placeholder="Book title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-ocid="create_listing.title_input"
                />
              </Field>
              <Field label="Author">
                <Input
                  placeholder="Author name"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  data-ocid="create_listing.author_input"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="ISBN">
                  <Input
                    placeholder="ISBN-13"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    data-ocid="create_listing.isbn_input"
                  />
                </Field>
                <Field label="Price ($)">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    data-ocid="create_listing.price_input"
                  />
                </Field>
              </div>
              <Field label="Condition">
                <Select
                  value={bookCondition}
                  onValueChange={(v) => setBookCondition(v as BookCondition)}
                >
                  <SelectTrigger data-ocid="create_listing.condition_select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={BookCondition.new_}>New</SelectItem>
                    <SelectItem value={BookCondition.good}>Good</SelectItem>
                    <SelectItem value={BookCondition.fair}>Fair</SelectItem>
                    <SelectItem value={BookCondition.poor}>Poor</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </>
          )}

          {/* Mentor form */}
          {type === "mentor" && (
            <>
              <Field label="Subject / Expertise">
                <Input
                  placeholder="e.g. Machine Learning, Calculus"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  data-ocid="create_listing.subject_input"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Rate ($/hr)">
                  <Input
                    type="number"
                    placeholder="25.00"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    data-ocid="create_listing.rate_input"
                  />
                </Field>
                <Field label="Availability">
                  <Input
                    placeholder="e.g. Mon/Wed 2–5pm"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    data-ocid="create_listing.availability_input"
                  />
                </Field>
              </div>
              <Field label="Bio">
                <Textarea
                  placeholder="Short bio…"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  className="resize-none"
                  data-ocid="create_listing.bio_input"
                />
              </Field>
            </>
          )}

          {/* Lost & Found form */}
          {type === "lostfound" && (
            <>
              <Field label="Item Name">
                <Input
                  placeholder="e.g. Blue backpack"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-ocid="create_listing.title_input"
                />
              </Field>
              <Field label="Description">
                <Textarea
                  placeholder="Describe the item…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="resize-none"
                  data-ocid="create_listing.description_input"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Location">
                  <Input
                    placeholder="Where seen/found"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    data-ocid="create_listing.location_input"
                  />
                </Field>
                <Field label="Date">
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    data-ocid="create_listing.date_input"
                  />
                </Field>
              </div>
              <Field label="Type">
                <Select
                  value={lfType}
                  onValueChange={(v) => setLfType(v as LostFoundType)}
                >
                  <SelectTrigger data-ocid="create_listing.type_select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={LostFoundType.lost}>
                      Lost — I lost this item
                    </SelectItem>
                    <SelectItem value={LostFoundType.found}>
                      Found — I found this item
                    </SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </>
          )}

          <Button
            className="w-full mt-1"
            onClick={handleSubmit}
            disabled={submitting}
            data-ocid="create_listing.submit_button"
          >
            {submitting ? "Submitting…" : "Submit"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
