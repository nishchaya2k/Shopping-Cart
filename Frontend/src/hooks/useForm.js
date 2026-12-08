import { useState } from "react";

/**
 * Keeps a form's values in one object.
 * Give each input a `name` and `onChange={onChange}`,
 * or call setField(name, value) directly.
 */
const useForm = (initialValues) => {
  const [values, setValues] = useState(initialValues);

  const onChange = (event) =>
    setValues((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const setField = (name, value) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  return { values, onChange, setField };
};

export default useForm;
