import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, PermissionsAndroid, Platform, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "expo-router";
import UltraSms, { SmsMessage } from "ultra-sms-native";

const C = { bg: "#101820", surface: "#1B2A36", border: "#263744", text: "#F4F7FA", muted: "#91A2AF", accent: "#F28C28", outgoing: "#284B63" };
type Thread = { address: string; messages: SmsMessage[]; latest: SmsMessage };

function groupMessages(rows: SmsMessage[]): Thread[] {
  const groups = new Map<string, SmsMessage[]>();
  rows.forEach((row) => { const key = row.address || "Unknown"; groups.set(key, [...(groups.get(key) || []), row]); });
  return Array.from(groups, ([address, messages]) => ({
    address,
    messages: messages.sort((a, b) => a.date - b.date),
    latest: messages.reduce((a, b) => a.date > b.date ? a : b),
  })).sort((a, b) => b.latest.date - a.latest.date);
}
const timeLabel = (date: number) => new Date(date).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

async function askSmsPermissions() {
  if (Platform.OS !== "android" || Number(Platform.Version) < 23) return true;
  const permissions = [PermissionsAndroid.PERMISSIONS.READ_SMS, PermissionsAndroid.PERMISSIONS.RECEIVE_SMS, PermissionsAndroid.PERMISSIONS.SEND_SMS];
  const result = await PermissionsAndroid.requestMultiple(permissions);
  return permissions.every((p) => result[p] === PermissionsAndroid.RESULTS.GRANTED);
}

export default function InboxScreen() {
  const [rows, setRows] = useState<SmsMessage[]>([]);
  const [isDefault, setIsDefault] = useState(false);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const role = await UltraSms.isDefaultSmsApp();
      setIsDefault(role);
      if (!role) { setRows([]); setProblem(null); return; }
      if (!(await askSmsPermissions())) { setProblem("SMS permissions are needed to load your inbox."); return; }
      setRows(await UltraSms.getMessages(500));
      setProblem(null);
    } catch (e) { setProblem(e instanceof Error ? e.message : "Could not load messages."); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const threads = useMemo(() => groupMessages(rows), [rows]);
  const current = threads.find((thread) => thread.address === selected);

  const chooseDefault = () => {
    try {
      UltraSms.requestDefaultSmsApp();
      Alert.alert("Android system prompt", "Choose Ultra SMS as your default SMS app, then return here.");
    } catch (e) { Alert.alert("Unable to request SMS role", e instanceof Error ? e.message : "Unknown error"); }
  };

  const send = async () => {
    if (!selected || !draft.trim()) return;
    setSending(true);
    try { await UltraSms.sendSms(selected, draft.trim()); setDraft(""); await refresh(); }
    catch (e) { Alert.alert("SMS could not be sent", e instanceof Error ? e.message : "Unknown error"); }
    finally { setSending(false); }
  };

  if (selected && current) {
    return <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={s.chatHeader}>
          <Pressable onPress={() => setSelected(null)}><Text style={s.back}>‹</Text></Pressable>
          <View style={s.flex}><Text style={s.chatTitle}>{selected}</Text><Text style={s.small}>{current.messages.length} messages</Text></View>
        </View>
        <FlatList data={current.messages} keyExtractor={(m) => m.id} contentContainerStyle={s.chatList} renderItem={({ item }) => {
          const outgoing = item.type === 2;
          return <View style={[s.bubble, outgoing ? s.outgoing : s.incoming]}><Text style={s.message}>{item.body}</Text><Text style={s.time}>{timeLabel(item.date)}</Text></View>;
        }} />
        <View style={s.composer}>
          <TextInput value={draft} onChangeText={setDraft} placeholder="Text message" placeholderTextColor={C.muted} style={s.input} multiline />
          <Pressable disabled={!draft.trim() || sending} onPress={send} style={[s.send, (!draft.trim() || sending) && s.disabled]}>{sending ? <ActivityIndicator color={C.bg} /> : <Text style={s.sendText}>Send</Text>}</Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>;
  }

  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" backgroundColor={C.bg} />
    <View style={s.header}><View><Text style={s.eyebrow}>PERSONAL MESSAGING</Text><Text style={s.title}>Ultra SMS</Text></View><View style={s.avatar}><Text style={s.avatarText}>U</Text></View></View>
    {!isDefault && <View style={s.setup}>
      <Text style={s.setupTitle}>Make Ultra SMS your default app</Text>
      <Text style={s.setupBody}>Android grants full SMS database and delivery access to the selected default SMS handler.</Text>
      <Pressable onPress={chooseDefault} style={s.primary}><Text style={s.primaryText}>Set as default SMS app</Text></Pressable>
    </View>}
    {problem ? <Text style={s.error}>{problem}</Text> : null}
    <View style={s.section}><Text style={s.sectionTitle}>Conversations</Text><Pressable onPress={refresh}><Text style={s.refresh}>Refresh</Text></Pressable></View>
    {loading ? <ActivityIndicator color={C.accent} style={s.loader} /> : <FlatList data={threads} keyExtractor={(t) => t.address} contentContainerStyle={s.list} renderItem={({ item }) =>
      <Pressable onPress={() => setSelected(item.address)} style={s.thread}>
        <View style={s.threadAvatar}><Text style={s.threadAvatarText}>{item.address.slice(-2)}</Text></View>
        <View style={s.threadBody}><View style={s.threadTop}><Text style={s.threadName}>{item.address}</Text><Text style={s.time}>{timeLabel(item.latest.date)}</Text></View><Text numberOfLines={1} style={s.preview}>{item.latest.body}</Text></View>
      </Pressable>
    } ListEmptyComponent={<Text style={s.empty}>{isDefault ? "No SMS conversations found." : "Your conversations will appear here after setup."}</Text>} />}
    <View style={s.footer}><Text style={s.footerText}>{isDefault ? "Default SMS handler · Messages stay on device" : "Setup required"}</Text></View>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg}, flex:{flex:1},
  header:{paddingHorizontal:22,paddingTop:24,paddingBottom:20,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  eyebrow:{color:C.muted,fontSize:10,letterSpacing:2,fontWeight:"700"}, title:{color:C.text,fontSize:30,fontWeight:"800",marginTop:5},
  avatar:{width:42,height:42,borderRadius:21,backgroundColor:C.accent,alignItems:"center",justifyContent:"center"},avatarText:{color:C.bg,fontSize:18,fontWeight:"900"},
  setup:{marginHorizontal:20,padding:17,borderRadius:16,backgroundColor:C.surface,borderWidth:1,borderColor:C.border},setupTitle:{color:C.text,fontSize:16,fontWeight:"700"},setupBody:{color:C.muted,fontSize:13,lineHeight:19,marginTop:7},
  primary:{backgroundColor:C.accent,paddingVertical:12,paddingHorizontal:15,borderRadius:12,alignSelf:"flex-start",marginTop:14},primaryText:{color:C.bg,fontWeight:"800"},
  error:{color:"#FF8C8C",paddingHorizontal:20,paddingTop:12,fontSize:12},section:{paddingHorizontal:22,paddingTop:24,paddingBottom:8,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  sectionTitle:{color:C.text,fontSize:18,fontWeight:"700"},refresh:{color:C.accent,fontWeight:"700"},loader:{marginTop:40},list:{paddingHorizontal:20,flexGrow:1},
  thread:{flexDirection:"row",paddingVertical:16,borderBottomWidth:1,borderBottomColor:C.border,gap:13},threadAvatar:{width:46,height:46,borderRadius:23,backgroundColor:C.surface,alignItems:"center",justifyContent:"center"},
  threadAvatarText:{color:C.accent,fontSize:12,fontWeight:"800"},threadBody:{flex:1},threadTop:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:8},
  threadName:{color:C.text,fontSize:15,fontWeight:"700",flex:1},time:{color:C.muted,fontSize:10},preview:{color:"#A8B5BF",fontSize:13,marginTop:5},
  empty:{color:C.muted,textAlign:"center",paddingTop:48},footer:{padding:16,borderTopWidth:1,borderTopColor:C.border},footerText:{color:C.muted,textAlign:"center",fontSize:11},
  chatHeader:{padding:18,flexDirection:"row",alignItems:"center",borderBottomWidth:1,borderColor:C.border,gap:14},back:{color:C.accent,fontSize:38,lineHeight:40},
  chatTitle:{color:C.text,fontSize:17,fontWeight:"700"},small:{color:C.muted,fontSize:11,marginTop:3},chatList:{padding:16,gap:10},
  bubble:{maxWidth:"84%",padding:12,borderRadius:15},incoming:{alignSelf:"flex-start",backgroundColor:C.surface},outgoing:{alignSelf:"flex-end",backgroundColor:C.outgoing},
  message:{color:C.text,fontSize:15,lineHeight:21},composer:{flexDirection:"row",alignItems:"flex-end",gap:9,padding:12,borderTopWidth:1,borderColor:C.border},
  input:{flex:1,color:C.text,backgroundColor:C.surface,borderRadius:14,paddingHorizontal:14,paddingVertical:11,maxHeight:110},send:{backgroundColor:C.accent,borderRadius:13,paddingHorizontal:17,paddingVertical:13},
  sendText:{color:C.bg,fontWeight:"800"},disabled:{opacity:0.45}
});
