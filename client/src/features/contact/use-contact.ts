"use client";

import { useMutation } from "@tanstack/react-query";
import { sendContact } from "./api";

export const useSendContact = () => useMutation({ mutationFn: sendContact });
