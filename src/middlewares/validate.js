// schema-аар req[source]-ийг шалгана. Буруу бол 400 { message, field }.
// Зөв бол цэвэрлэсэн утгыг req.valid[source]-д хийнэ
// (Express 5-д req.query-г дахин бичих боломжгүй тул тусдаа хадгална).
export const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const issue = result.error.issues[0];
    // .strict()-ийн илүү талбар (жишээ нь POST /books-д id)
    if (issue.code === "unrecognized_keys") {
      return res.status(400).json({
        message: `Зөвшөөрөгдөөгүй талбар: ${issue.keys.join(", ")}`,
        field: issue.keys.join(","),
      });
    }
    return res.status(400).json({
      message: issue.message,
      field: issue.path.join("."),
    });
  }
  req.valid = { ...req.valid, [source]: result.data };
  next();
};
