import { useState } from "react";

/**
 * Keeps a form's values in one object.
 * Give each input a `name` and `onChange={onChange}`.
 */
const useForm = (initialValues) => {
  const [values, setValues] = useState(initialValues);

  const onChange = (event) =>
    setValues((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  return { values, onChange };
};

export default useForm;
