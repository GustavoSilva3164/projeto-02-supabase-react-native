import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native'
import { supabase } from '../services/supabase'

export default function UsuariosScreen() {
  const [usuarios, setUsuarios] = useState([])

  useEffect(() => {
    listarUsuarios()
  }, [])

  async function listarUsuarios() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('nome', { ascending: true })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setUsuarios(data || [])
  }

  function calcularNivel(xp) {
    if (xp >= 450) return 4
    if (xp >= 250) return 3
    if (xp >= 100) return 2
    return 1
  }

  async function atualizarUsuario(usuario, campo, valor) {
    let novoValor = usuario[campo] + valor

    if (campo === 'hp' && novoValor <= 0) {
      novoValor = 0

      await supabase
        .from('profiles')
        .update({ hp: novoValor, banido: true })
        .eq('id', usuario.id)

      listarUsuarios()
      return
    }

    if (novoValor < 0) novoValor = 0

    const dados = {
      [campo]: novoValor
    }

    if (campo === 'xp') {
      dados.nivel = calcularNivel(novoValor)
      dados.mana = 3 + dados.nivel
    }

    const { error } = await supabase
      .from('profiles')
      .update(dados)
      .eq('id', usuario.id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    listarUsuarios()
  }

  async function alternarBanimento(usuario) {
    const { error } = await supabase
      .from('profiles')
      .update({ banido: !usuario.banido })
      .eq('id', usuario.id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    listarUsuarios()
  }

  async function mudarRole(usuario) {
    const novaRole = usuario.role === 'mestre' ? 'jogador' : 'mestre'

    const { error } = await supabase
      .from('profiles')
      .update({ role: novaRole })
      .eq('id', usuario.id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    listarUsuarios()
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      data={usuarios}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text style={styles.titulo}>Gerenciar Usuários</Text>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.nome}>{item.nome}</Text>
          <Text style={styles.info}>Role: {item.role}</Text>
          <Text style={styles.info}>XP: {item.xp}</Text>
          <Text style={styles.info}>Nível: {item.nivel}</Text>
          <Text style={styles.info}>Mana: {item.mana}</Text>
          <Text style={styles.info}>HP: {item.hp}</Text>
          <Text style={styles.info}>
            Status: {item.banido ? 'Banido' : 'Ativo'}
          </Text>

          <View style={styles.linha}>
            <TouchableOpacity style={styles.botao} onPress={() => atualizarUsuario(item, 'xp', 50)}>
              <Text style={styles.textoBotao}>+50 XP</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.botao} onPress={() => atualizarUsuario(item, 'xp', -50)}>
              <Text style={styles.textoBotao}>-50 XP</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.linha}>
            <TouchableOpacity style={styles.botaoHp} onPress={() => atualizarUsuario(item, 'hp', 10)}>
              <Text style={styles.textoBotaoClaro}>+10 HP</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.botaoPerigo} onPress={() => atualizarUsuario(item, 'hp', -25)}>
              <Text style={styles.textoBotaoClaro}>-25 HP</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.botaoAzul} onPress={() => mudarRole(item)}>
            <Text style={styles.textoBotaoClaro}>
              Tornar {item.role === 'mestre' ? 'Jogador' : 'Mestre'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botaoPerigo} onPress={() => alternarBanimento(item)}>
            <Text style={styles.textoBotaoClaro}>
              {item.banido ? 'Desbanir' : 'Banir'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#101820',
    textAlign: 'center',
    marginBottom: 8
  },
  info: {
    color: '#374151',
    marginTop: 4
  },
  linha: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10
  },
  botao: {
    backgroundColor: '#f5c542',
    padding: 10,
    borderRadius: 8,
    flex: 1
  },
  botaoHp: {
    backgroundColor: '#16a34a',
    padding: 10,
    borderRadius: 8,
    flex: 1
  },
  botaoPerigo: {
    backgroundColor: '#b91c1c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    flex: 1
  },
  botaoAzul: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  textoBotao: {
    color: '#101820',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  textoBotaoClaro: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold'
  }
})