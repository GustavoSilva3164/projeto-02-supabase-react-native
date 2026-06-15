import { useEffect, useState } from 'react'
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  View,
  Image
} from 'react-native'
import { supabase } from '../services/supabase'
import { imagensPersonagens } from '../data/imagensPersonagens'

export default function ComposicoesScreen() {
  const [composicoes, setComposicoes] = useState([])
  const [personagens, setPersonagens] = useState([])
  const [profile, setProfile] = useState(null)

  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [selecionados, setSelecionados] = useState([])
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  useEffect(() => {
    buscarPerfil()
    listarPersonagens()
    listarComposicoes()
  }, [])

  async function buscarPerfil() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) return

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single()

    setProfile(data)
  }

  async function listarPersonagens() {
    const { data, error } = await supabase
      .from('personagens')
      .select('*')
      .order('nome', { ascending: true })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setPersonagens(data || [])
  }

  async function listarComposicoes() {
    const { data, error } = await supabase
      .from('composicoes')
      .select(`
        *,
        profiles (
          nome
        ),
        composicao_personagens (
          personagens (
            id,
            nome
          )
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    setComposicoes(data || [])
  }

  function calcularNivel(xp) {
    if (xp >= 450) return 4
    if (xp >= 250) return 3
    if (xp >= 100) return 2
    return 1
  }

  async function adicionarXp(usuarioId, valor) {
    const { data } = await supabase
      .from('profiles')
      .select('xp, hp')
      .eq('id', usuarioId)
      .single()

    if (!data) return

    const novoXp = data.xp + valor
    const novoNivel = calcularNivel(novoXp)

    await supabase
      .from('profiles')
      .update({
        xp: novoXp,
        nivel: novoNivel,
        mana: 3 + novoNivel,
        hp: Math.min(data.hp + 3, 100)
      })
      .eq('id', usuarioId)
  }

  function selecionarPersonagem(id) {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter((item) => item !== id))
      return
    }

    if (selecionados.length >= 4) {
      Alert.alert('Limite', 'Escolha no máximo 4 personagens')
      return
    }

    setSelecionados([...selecionados, id])
  }

  async function criarComposicao() {
    if (!titulo || selecionados.length === 0) {
      Alert.alert('Erro', 'Informe o título e selecione personagens')
      return
    }

    const { data: userData } = await supabase.auth.getUser()

    const { data: composicaoCriada, error } = await supabase
      .from('composicoes')
      .insert({
        titulo,
        descricao,
        usuario_id: userData.user.id
      })
      .select()
      .single()

    if (error) {
      Alert.alert('Erro ao criar composição', error.message)
      return
    }

    const personagensComposicao = selecionados.map((personagemId) => ({
      composicao_id: composicaoCriada.id,
      personagem_id: personagemId
    }))

    const { error: personagensError } = await supabase
      .from('composicao_personagens')
      .insert(personagensComposicao)

    if (personagensError) {
      Alert.alert('Erro ao adicionar personagens', personagensError.message)
      return
    }

    await adicionarXp(userData.user.id, 25)

    setTitulo('')
    setDescricao('')
    setSelecionados([])
    setMostrarFormulario(false)

    listarComposicoes()
  }

  async function excluirComposicao(id) {
    const { error } = await supabase
      .from('composicoes')
      .delete()
      .eq('id', id)

    if (error) {
      Alert.alert('Erro ao excluir', error.message)
      return
    }

    listarComposicoes()
  }

  async function recomendarComposicao(item) {
    const { error } = await supabase
      .from('composicoes')
      .update({
        fixa: !item.fixa
      })
      .eq('id', item.id)

    if (error) {
      Alert.alert('Erro', error.message)
      return
    }

    listarComposicoes()
  }

  function podeExcluir(item) {
    if (profile?.role === 'mestre') return true
    if (profile?.id === item.usuario_id) return true
    return false
  }

  function renderComposicao({ item }) {
    return (
      <View style={styles.item}>
        <Text style={styles.nome}>{item.titulo}</Text>
        <Text style={styles.info}>Autor: {item.profiles?.nome || 'Usuário'}</Text>

        <View style={styles.time}>
          {item.composicao_personagens?.map((relacao) => {
            const personagem = relacao.personagens
            const imagem = imagensPersonagens[personagem?.nome]

            return (
              <View key={personagem?.id} style={styles.personagemCard}>
                {imagem ? (
                  <Image source={imagem} style={styles.personagemImagemGrande} />
                ) : null}
                <Text style={styles.personagemNome}>{personagem?.nome}</Text>
              </View>
            )
          })}
        </View>

        {item.descricao ? (
          <Text style={styles.descricao}>{item.descricao}</Text>
        ) : null}

        {item.fixa ? (
          <Text style={styles.selo}>Composição recomendada</Text>
        ) : null}

        {profile?.role === 'mestre' && (
          <TouchableOpacity
            style={styles.botaoRecomendar}
            onPress={() => recomendarComposicao(item)}
          >
            <Text style={styles.textoBotaoClaro}>
              {item.fixa ? 'Remover recomendação' : 'Recomendar composição'}
            </Text>
          </TouchableOpacity>
        )}

        {podeExcluir(item) && (
          <TouchableOpacity
            style={styles.botaoExcluir}
            onPress={() => excluirComposicao(item.id)}
          >
            <Text style={styles.textoBotaoClaro}>Excluir</Text>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      data={composicoes}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <>
          <Text style={styles.titulo}>Composições</Text>

          <TouchableOpacity
            style={styles.botao}
            onPress={() => setMostrarFormulario(!mostrarFormulario)}
          >
            <Text style={styles.textoBotao}>
              {mostrarFormulario ? 'Fechar formulário' : '+ Nova composição'}
            </Text>
          </TouchableOpacity>

          {mostrarFormulario && (
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Criar composição</Text>

              <TextInput
                style={styles.input}
                placeholder="Título da composição"
                value={titulo}
                onChangeText={setTitulo}
              />

              <Text style={styles.label}>
                Escolha até 4 personagens ({selecionados.length}/4)
              </Text>

              <FlatList
                data={personagens}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.personagemOpcao,
                      selecionados.includes(item.id) && styles.personagemSelecionado
                    ]}
                    onPress={() => selecionarPersonagem(item.id)}
                  >
                    {imagensPersonagens[item.nome] ? (
                      <Image source={imagensPersonagens[item.nome]} style={styles.personagemImagem} />
                    ) : null}
                    <Text style={styles.personagemTexto}>{item.nome}</Text>
                  </TouchableOpacity>
                )}
              />

              <TextInput
                style={[styles.input, styles.inputDescricao]}
                placeholder="Descrição da composição"
                value={descricao}
                onChangeText={setDescricao}
                multiline
              />

              <TouchableOpacity style={styles.botao} onPress={criarComposicao}>
                <Text style={styles.textoBotao}>Criar Composição</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      }
      renderItem={renderComposicao}
      ListEmptyComponent={
        <Text style={styles.vazio}>Nenhuma composição cadastrada ainda.</Text>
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
    backgroundColor: '#1f2937',
    padding: 14,
    borderRadius: 10,
    marginTop: 12,
    marginBottom: 16
  },
  cardTitulo: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10
  },
  label: {
    color: '#fff',
    marginBottom: 8,
    marginTop: 8,
    fontWeight: 'bold'
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  inputDescricao: { minHeight: 80, textAlignVertical: 'top' },
  botao: {
    backgroundColor: '#f5c542',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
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
  },
  personagemOpcao: {
    backgroundColor: '#374151',
    padding: 10,
    borderRadius: 10,
    marginRight: 10,
    marginBottom: 12,
    width: 110,
    alignItems: 'center'
  },
  personagemSelecionado: { backgroundColor: '#f5c542' },
  personagemImagem: {
    width: 64,
    height: 64,
    borderRadius: 12,
    marginBottom: 6
  },
  personagemTexto: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  item: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },
  nome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#101820',
    textAlign: 'center'
  },
  info: { color: '#374151', marginTop: 4 },
  descricao: { color: '#111827', marginTop: 8 },
  time: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 10
  },
  personagemCard: {
    alignItems: 'center',
    margin: 6,
    width: 85
  },
  personagemImagemGrande: {
    width: 62,
    height: 62,
    borderRadius: 12
  },
  personagemNome: {
    color: '#111827',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4
  },
  selo: {
    backgroundColor: '#f5c542',
    color: '#101820',
    fontWeight: 'bold',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    textAlign: 'center'
  },
  botaoRecomendar: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  botaoExcluir: {
    backgroundColor: '#b91c1c',
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  vazio: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20
  }
})