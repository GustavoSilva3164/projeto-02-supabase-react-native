import { useEffect, useState } from 'react'
import { Text, TouchableOpacity, StyleSheet, FlatList, Alert, View } from 'react-native'
import { supabase } from '../services/supabase'

export default function DenunciasScreen() {
  const [denuncias, setDenuncias] = useState([])

  useEffect(() => {
    listarDenuncias()
  }, [])

  async function listarDenuncias() {
    const { data, error } = await supabase
      .from('denuncias')
      .select(`
        *,
        denunciante:profiles!denuncias_denunciante_id_fkey (
          nome
        ),
        denunciado:profiles!denuncias_usuario_denunciado_id_fkey (
          nome,
          hp,
          banido
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setDenuncias(data || [])
  }

  async function atualizarStatus(id, status) {
    const { error } = await supabase
      .from('denuncias')
      .update({ status })
      .eq('id', id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    listarDenuncias()
  }

  async function punirUsuario(item, dano) {
    const novoHp = Math.max((item.denunciado?.hp || 0) - dano, 0)
    const banido = novoHp <= 0

    const { error } = await supabase
      .from('profiles')
      .update({
        hp: novoHp,
        banido
      })
      .eq('id', item.usuario_denunciado_id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    await atualizarStatus(item.id, 'aceita')
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      data={denuncias}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text style={styles.titulo}>Denúncias</Text>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.nome}>Motivo: {item.motivo}</Text>
          <Text style={styles.info}>Denunciante: {item.denunciante?.nome || 'Usuário'}</Text>
          <Text style={styles.info}>Denunciado: {item.denunciado?.nome || 'Usuário'}</Text>
          <Text style={styles.info}>HP atual: {item.denunciado?.hp ?? 'N/A'}</Text>
          <Text style={styles.info}>Status: {item.status}</Text>

          <TouchableOpacity style={styles.botaoLeve} onPress={() => punirUsuario(item, 25)}>
            <Text style={styles.textoBotao}>Punir -25 HP</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botaoMedio} onPress={() => punirUsuario(item, 50)}>
            <Text style={styles.textoBotao}>Punir -50 HP</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botaoPerigo} onPress={() => punirUsuario(item, 100)}>
            <Text style={styles.textoBotao}>Banir usuário</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botaoIgnorar} onPress={() => atualizarStatus(item.id, 'recusada')}>
            <Text style={styles.textoBotao}>Ignorar denúncia</Text>
          </TouchableOpacity>
        </View>
      )}
      ListEmptyComponent={
        <Text style={styles.vazio}>Nenhuma denúncia encontrada.</Text>
      }
    />
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#101820' },
  conteudo: { padding: 16, paddingBottom: 40 },
  titulo: {
    fontSize: 28,
    color: '#f5c542',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16
  },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },
  nome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#101820',
    marginBottom: 8
  },
  info: {
    color: '#374151',
    marginTop: 4
  },
  botaoLeve: {
    backgroundColor: '#f59e0b',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoMedio: {
    backgroundColor: '#ea580c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoPerigo: {
    backgroundColor: '#b91c1c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoIgnorar: {
    backgroundColor: '#374151',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  textoBotao: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  vazio: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20
  }
})