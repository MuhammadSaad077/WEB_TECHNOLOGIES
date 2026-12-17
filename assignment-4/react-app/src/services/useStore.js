import { useState, useEffect, useCallback } from "react";
import { enqueueSnackbar } from "notistack";
import api, { message } from "./api";

export default function useStore(resource) {
  const [rows, setRows] = useState([]);
  const refresh = useCallback(async () => {
    try { setRows((await api.get(resource)).data); }
    catch (error) { enqueueSnackbar(message(error), { variant: "error" }); }
  }, [resource]);
  useEffect(() => { refresh(); }, [refresh]);
  async function save(method, suffix, data) {
    try {
      await api.request({ method, url: resource + suffix, data });
      await refresh();
      enqueueSnackbar("Changes saved.", { variant: "success" });
      return true;
    } catch (error) {
      enqueueSnackbar(message(error), { variant: "error" });
      return false;
    }
  }
  return { rows, save };
}
