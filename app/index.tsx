import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Thread = {
  id: string;
  name: string;
  preview: string;
  time: string;
  unread?: boolean;
};

const SAMPLE_THREADS: Thread[] = [
  {
    id: "1",
    name: "Messages will appear here",
    preview: "Once SMS access is implemented, your conversations will show up in this inbox.",
    time: "—",
  },
];

export default function InboxScreen() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "unread">("all");

  const threads = useMemo(
    () =>
      SAMPLE_THREADS.filter((thread) => {
        const matchesQuery =
          thread.name.toLowerCase().includes(query.toLowerCase()) ||
          thread.preview.toLowerCase().includes(query.toLowerCase());
        return matchesQuery && (tab === "all" || thread.unread);
      }),
    [query, tab]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#101820" />
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>PERSONAL MESSAGING</Text>
          <Text style={styles.title}>Ultra SMS</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>U</Text></View>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search conversations"
        placeholderTextColor="#82909B"
        style={styles.search}
        accessibilityLabel="Search conversations"
      />

      <View style={styles.tabs}>
        <Pressable onPress={() => setTab("all")} style={[styles.tab, tab === "all" && styles.activeTab]}>
          <Text style={[styles.tabText, tab === "all" && styles.activeTabText]}>All messages</Text>
        </Pressable>
        <Pressable onPress={() => setTab("unread")} style={[styles.tab, tab === "unread" && styles.activeTab]}>
          <Text style={[styles.tabText, tab === "unread" && styles.activeTabText]}>Unread</Text>
        </Pressable>
      </View>

      <FlatList
        data={threads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.thread}>
            <View style={styles.threadAvatar}><Text style={styles.threadAvatarText}>SMS</Text></View>
            <View style={styles.threadBody}>
              <View style={styles.threadTop}>
                <Text style={styles.threadName}>{item.name}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <Text style={styles.preview}>{item.preview}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No conversations found.</Text>}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Inbox foundation · SMS engine not connected yet</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#101820" },
  header: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: "#8EA2B2", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  title: { color: "#F4F7FA", fontSize: 30, fontWeight: "800", marginTop: 5 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#F28C28", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#101820", fontSize: 18, fontWeight: "900" },
  search: { marginHorizontal: 20, backgroundColor: "#1B2A36", color: "#F4F7FA", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15 },
  tabs: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  tab: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9, backgroundColor: "#1B2A36" },
  activeTab: { backgroundColor: "#F28C28" },
  tabText: { color: "#B5C1CA", fontSize: 13, fontWeight: "600" },
  activeTabText: { color: "#101820" },
  list: { paddingHorizontal: 20, paddingTop: 8, flexGrow: 1 },
  thread: { flexDirection: "row", paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: "#263744", gap: 13 },
  threadAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#263744", alignItems: "center", justifyContent: "center" },
  threadAvatarText: { color: "#F28C28", fontSize: 10, fontWeight: "800" },
  threadBody: { flex: 1 },
  threadTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  threadName: { color: "#F4F7FA", fontSize: 15, fontWeight: "700", flex: 1 },
  time: { color: "#82909B", fontSize: 11 },
  preview: { color: "#A8B5BF", fontSize: 13, lineHeight: 19, marginTop: 5 },
  empty: { color: "#A8B5BF", textAlign: "center", paddingTop: 48 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: "#263744" },
  footerText: { color: "#82909B", textAlign: "center", fontSize: 11 },
});
