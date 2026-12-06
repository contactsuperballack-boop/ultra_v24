import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ChevronLeft } from "lucide-react-native";
import { trpc } from "../lib/trpc";
import { useTheme } from "../themeContext/ThemeContext";
import type { SearchStackParamList } from "./SearchStack";

function naira(value: unknown) { return `₦${Number(value ?? 0).toLocaleString("en-NG")}`; }

/** Buyer view of Home Services requests, including explicit final-price decisions. */
export function ServiceBookingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<SearchStackParamList>>();
  const { colors } = useTheme();
  const utils = trpc.useUtils();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const { data, isLoading, error } = trpc.serviceRequests.myRequests.useQuery();
  const confirm = trpc.serviceRequests.confirmFinalPrice.useMutation({ onSuccess: () => utils.serviceRequests.myRequests.invalidate() });
  const dispute = trpc.serviceRequests.disputeFinalPrice.useMutation({ onSuccess: () => utils.serviceRequests.myRequests.invalidate() });
  const confirmVisit = trpc.serviceRequests.confirmOccurrenceFinalPrice.useMutation({ onSuccess: () => utils.serviceRequests.myRequests.invalidate() });
  const disputeVisit = trpc.serviceRequests.disputeOccurrenceFinalPrice.useMutation({ onSuccess: () => utils.serviceRequests.myRequests.invalidate() });

  const askToConfirm = (price: unknown, onConfirm: () => void) => {
    Alert.alert(
      "Confirm final price",
      `You are confirming ${naira(price)}. This records your acceptance and allows ULTRA to calculate the service commission.`,
      [{ text: "Review again", style: "cancel" }, { text: "Confirm price", onPress: onConfirm }],
    );
  };

  return <View style={[styles.container, { backgroundColor: colors.bg }]}>
    <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.line }]}>
      <TouchableOpacity onPress={() => navigation.goBack()}><ChevronLeft size={22} color={colors.ink} /></TouchableOpacity>
      <Text style={[styles.title, { color: colors.ink }]}>My service requests</Text>
      <View style={{ width: 22 }} />
    </View>
    {isLoading && <ActivityIndicator color={colors.accent} style={{ marginTop: 32 }} />}
    {error && <Text style={[styles.muted, { color: colors.inkSoft }]}>{error.message}</Text>}
    <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
      {(data ?? []).map((request: any) => <View key={request.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
        <Text style={[styles.provider, { color: colors.ink }]}>{request.providerProfile?.businessName ?? "Service provider"}</Text>
        <Text style={[styles.muted, { color: colors.inkSoft }]}>{request.category.replaceAll("_", " ")} · {request.status.replaceAll("_", " ")}</Text>
        {request.finalPriceStatus === "PENDING_CUSTOMER" && <View style={[styles.pending, { backgroundColor: colors.accentSoft }]}>
          <Text style={[styles.section, { color: colors.ink }]}>Confirm the final price</Text>
          <Text style={[styles.price, { color: colors.ink }]}>{naira(request.finalPriceProposedNaira)}</Text>
          <Text style={[styles.muted, { color: colors.inkSoft }]}>Commission is not accrued until you confirm this amount or ULTRA support records an administrator resolution. If unanswered for seven days, support will follow up; silence is not acceptance.</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Confirm final price ${naira(request.finalPriceProposedNaira)}`} disabled={confirm.isPending} onPress={() => askToConfirm(request.finalPriceProposedNaira, () => confirm.mutate({ serviceRequestId: request.id }))} style={[styles.primary, { backgroundColor: colors.accent, opacity: confirm.isPending ? 0.6 : 1 }]}><Text style={styles.primaryText}>{confirm.isPending ? "Confirming…" : "Confirm final price"}</Text></TouchableOpacity>
          <TextInput value={reasons[request.id] ?? ""} onChangeText={(v) => setReasons((old) => ({ ...old, [request.id]: v }))} placeholder="Explain why you dispute this price (at least 10 characters)" placeholderTextColor={colors.inkSoft} multiline style={[styles.input, { borderColor: colors.line, color: colors.ink }]} />
          <TouchableOpacity disabled={dispute.isPending || (reasons[request.id] ?? "").trim().length < 10} onPress={() => dispute.mutate({ serviceRequestId: request.id, reason: reasons[request.id].trim() })} style={[styles.secondary, { borderColor: "#B45353" }]}><Text style={{ color: "#B45353", fontWeight: "700", fontSize: 12 }}>Dispute price</Text></TouchableOpacity>
        </View>}
        {request.finalPriceStatus === "DISPUTED" && <Text style={styles.disputed}>Price disputed — support review pending. Commission remains on hold.</Text>}
        {(request.recurringAgreements ?? []).flatMap((agreement: any) => agreement.occurrences ?? []).map((occurrence: any) => <View key={occurrence.id} style={[styles.visit, { borderTopColor: colors.line }]}>
          <Text style={[styles.muted, { color: colors.inkSoft }]}>Visit · {new Date(occurrence.scheduledAt).toLocaleDateString("en-NG")}</Text>
          {occurrence.finalPriceStatus === "PENDING_CUSTOMER" && <>
            <Text style={[styles.price, { color: colors.ink }]}>{naira(occurrence.finalPriceProposedNaira)}</Text>
            <Text style={[styles.muted, { color: colors.inkSoft }]}>Confirm this visit price or dispute it. No commission is charged on silence.</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Confirm visit price ${naira(occurrence.finalPriceProposedNaira)}`} disabled={confirmVisit.isPending} onPress={() => askToConfirm(occurrence.finalPriceProposedNaira, () => confirmVisit.mutate({ occurrenceId: occurrence.id }))} style={[styles.primary, { backgroundColor: colors.accent, opacity: confirmVisit.isPending ? 0.6 : 1 }]}><Text style={styles.primaryText}>{confirmVisit.isPending ? "Confirming…" : "Confirm visit price"}</Text></TouchableOpacity>
            <TextInput value={reasons[occurrence.id] ?? ""} onChangeText={(v) => setReasons((old) => ({ ...old, [occurrence.id]: v }))} placeholder="Dispute reason (at least 10 characters)" placeholderTextColor={colors.inkSoft} multiline style={[styles.input, { borderColor: colors.line, color: colors.ink }]} />
            <TouchableOpacity disabled={disputeVisit.isPending || (reasons[occurrence.id] ?? "").trim().length < 10} onPress={() => disputeVisit.mutate({ occurrenceId: occurrence.id, reason: reasons[occurrence.id].trim() })} style={[styles.secondary, { borderColor: "#B45353" }]}><Text style={{ color: "#B45353", fontWeight: "700", fontSize: 12 }}>Dispute visit price</Text></TouchableOpacity>
          </>}
          {occurrence.finalPriceStatus === "DISPUTED" && <Text style={styles.disputed}>Visit price disputed — commission remains on hold.</Text>}
        </View>)}
      </View>)}
      {!isLoading && (data?.length ?? 0) === 0 && <Text style={[styles.muted, { color: colors.inkSoft }]}>You have no service requests yet.</Text>}
      {(confirm.error || dispute.error || confirmVisit.error || disputeVisit.error) && <Text style={styles.disputed}>{confirm.error?.message ?? dispute.error?.message ?? confirmVisit.error?.message ?? disputeVisit.error?.message}</Text>}
    </ScrollView>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 }, header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingTop: 54, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 16, fontWeight: "700" }, card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 }, provider: { fontSize: 14, fontWeight: "700" }, muted: { fontSize: 11, lineHeight: 16 }, section: { fontSize: 13, fontWeight: "700" }, pending: { borderRadius: 10, padding: 10, gap: 8, marginTop: 8 }, price: { fontSize: 18, fontWeight: "800" }, primary: { borderRadius: 9, padding: 11, alignItems: "center" }, primaryText: { color: "#fff", fontSize: 12, fontWeight: "700" }, input: { borderWidth: 1, borderRadius: 8, padding: 9, minHeight: 56, textAlignVertical: "top", fontSize: 12 }, secondary: { borderWidth: 1, borderRadius: 9, padding: 10, alignItems: "center" }, disputed: { color: "#A16207", fontSize: 11, marginTop: 6 }, visit: { borderTopWidth: 1, paddingTop: 10, marginTop: 8, gap: 7 },
});
